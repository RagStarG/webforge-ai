from abc import ABC, abstractmethod

from app.schemas.ai import (
    AIGenerateRequest,
    AIGenerateResponse,
    AIProviderInfo,
    AIProviderName,
)


class AIProvider(ABC):
    """Abstract contract for all AI model providers in WebForge AI."""

    provider_name: AIProviderName
    display_name: str
    default_model: str
    available_models: list[str]
    docs_url: str = ""

    @property
    @abstractmethod
    def is_configured(self) -> bool:
        """Return True if the provider's API key is present in environment settings."""

    def info(
        self,
        *,
        user_masked_key: str | None = None,
    ) -> AIProviderInfo:
        if user_masked_key:
            key_source: str | None = "user"
            configured = True
            masked_key: str | None = user_masked_key
        elif self.is_configured:
            key_source = "env"
            configured = True
            masked_key = None
        else:
            key_source = None
            configured = False
            masked_key = None

        return AIProviderInfo(
            provider=self.provider_name,
            display_name=self.display_name,
            configured=configured,
            default_model=self.default_model,
            available_models=list(self.available_models),
            key_source=key_source,  # type: ignore[arg-type]
            masked_key=masked_key,
            docs_url=self.docs_url,
        )

    @abstractmethod
    async def generate(
        self,
        request: AIGenerateRequest,
        *,
        api_key_override: str | None = None,
    ) -> AIGenerateResponse:
        """Execute a completion request against the upstream provider."""
