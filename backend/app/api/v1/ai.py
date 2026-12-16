from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.crypto import decrypt_secret, encrypt_secret, mask_secret
from app.core.exceptions import DatabaseUnavailableError
from app.core.security import (
    AuthenticatedUser,
    get_current_user,
    get_optional_current_user,
)
from app.db.models.generation import GenerationRun
from app.db.models.user_key import UserApiKey
from app.db.session import get_db
from app.schemas.ai import (
    AIGenerateRequest,
    AIGenerateResponse,
    AIProviderName,
    AIProvidersResponse,
    UserApiKeyStatus,
    UserApiKeyUpsert,
)
from app.services.ai.registry import AIProviderRegistry, get_ai_registry

router = APIRouter(prefix="/ai", tags=["ai"])


@router.get("/providers", response_model=AIProvidersResponse)
def list_ai_providers(
    current_user: AuthenticatedUser | None = Depends(get_optional_current_user),
    ai_registry: AIProviderRegistry = Depends(get_ai_registry),
    db: Session = Depends(get_db),
) -> AIProvidersResponse:
    """List supported AI providers and whether each has a server or BYOK API key configured."""
    user_masked_keys: dict[str, str] = {}
    if current_user is not None:
        try:
            rows = db.scalars(
                select(UserApiKey).where(UserApiKey.owner_id == current_user.user_id)
            ).all()
            user_masked_keys = {row.provider: row.masked_key for row in rows}
        except DatabaseUnavailableError:
            user_masked_keys = {}
    return ai_registry.list_providers(user_masked_keys=user_masked_keys)


@router.post("/keys", response_model=UserApiKeyStatus)
def upsert_user_api_key(
    payload: UserApiKeyUpsert,
    current_user: AuthenticatedUser = Depends(get_current_user),
    ai_registry: AIProviderRegistry = Depends(get_ai_registry),
    db: Session = Depends(get_db),
) -> UserApiKeyStatus:
    """Encrypt and store a user-supplied BYOK API key for the selected provider."""
    ai_registry.get_provider(payload.provider)
    cleaned_key = payload.api_key.strip()
    encrypted = encrypt_secret(cleaned_key)
    masked = mask_secret(cleaned_key)

    existing = db.scalar(
        select(UserApiKey).where(
            UserApiKey.owner_id == current_user.user_id,
            UserApiKey.provider == payload.provider,
        )
    )
    if existing is None:
        existing = UserApiKey(
            owner_id=current_user.user_id,
            provider=payload.provider,
            encrypted_key=encrypted,
            masked_key=masked,
        )
        db.add(existing)
    else:
        existing.encrypted_key = encrypted
        existing.masked_key = masked

    db.commit()
    db.refresh(existing)
    return UserApiKeyStatus(
        provider=payload.provider,
        configured=True,
        masked_key=existing.masked_key,
    )


@router.delete("/keys/{provider}", response_model=UserApiKeyStatus)
def delete_user_api_key(
    provider: AIProviderName,
    current_user: AuthenticatedUser = Depends(get_current_user),
    ai_registry: AIProviderRegistry = Depends(get_ai_registry),
    db: Session = Depends(get_db),
) -> UserApiKeyStatus:
    """Remove a user's stored BYOK API key for the given provider."""
    ai_registry.get_provider(provider)
    existing = db.scalar(
        select(UserApiKey).where(
            UserApiKey.owner_id == current_user.user_id,
            UserApiKey.provider == provider,
        )
    )
    if existing is not None:
        db.delete(existing)
        db.commit()

    return UserApiKeyStatus(
        provider=provider,
        configured=False,
        masked_key=None,
    )


@router.post("/generate", response_model=AIGenerateResponse)
async def generate_completion(
    payload: AIGenerateRequest,
    current_user: AuthenticatedUser = Depends(get_current_user),
    ai_registry: AIProviderRegistry = Depends(get_ai_registry),
    db: Session = Depends(get_db),
) -> AIGenerateResponse:
    """Run a provider-independent AI completion using user BYOK key if set, else server key."""
    target_provider = ai_registry.get_provider(payload.provider).provider_name
    user_key_row = db.scalar(
        select(UserApiKey).where(
            UserApiKey.owner_id == current_user.user_id,
            UserApiKey.provider == target_provider,
        )
    )
    api_key_override = (
        decrypt_secret(user_key_row.encrypted_key) if user_key_row is not None else None
    )

    result = await ai_registry.generate(payload, api_key_override=api_key_override)

    run = GenerationRun(
        owner_id=current_user.user_id,
        provider=result.provider,
        model=result.model,
        prompt=payload.prompt,
        response_text=result.content,
        input_tokens=result.usage.input_tokens,
        output_tokens=result.usage.output_tokens,
        latency_ms=result.latency_ms,
    )
    db.add(run)
    db.commit()

    return result
