from functools import lru_cache

import jwt
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient
from pydantic import BaseModel

from app.core.config import Settings, get_settings
from app.core.exceptions import AuthenticationError

bearer_scheme = HTTPBearer(auto_error=False)


class AuthenticatedUser(BaseModel):
    """Represents the authenticated Supabase user extracted from a verified JWT."""

    user_id: str
    email: str | None = None
    role: str | None = None


@lru_cache(maxsize=4)
def _get_jwks_client(jwks_url: str) -> PyJWKClient:
    return PyJWKClient(jwks_url, timeout=5, cache_keys=True, lifespan=3600)


def _decode_supabase_jwt(token: str, settings: Settings) -> dict[str, object]:
    has_secret = bool(
        settings.supabase_jwt_secret
        and settings.supabase_jwt_secret != "your-supabase-jwt-secret"
    )
    has_url = bool(
        settings.supabase_url
        and "your-project-ref.supabase.co" not in settings.supabase_url
    )

    if not has_secret and not has_url:
        raise AuthenticationError(
            message="Supabase authentication is not configured on the backend. Set SUPABASE_JWT_SECRET or SUPABASE_URL.",
            code="AUTH_NOT_CONFIGURED",
        )

    try:
        header = jwt.get_unverified_header(token)
        alg = str(header.get("alg", "HS256"))

        if alg.startswith("HS") and has_secret:
            payload = jwt.decode(
                token,
                settings.supabase_jwt_secret,
                algorithms=["HS256", "HS384", "HS512"],
                audience=settings.supabase_jwt_audience,
            )
            return dict(payload)

        if has_url:
            jwks_url = f"{settings.supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
            signing_key = _get_jwks_client(jwks_url).get_signing_key_from_jwt(token)
            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=["RS256", "ES256"],
                audience=settings.supabase_jwt_audience,
            )
            return dict(payload)

        raise AuthenticationError(
            message="Unable to verify JWT algorithm with the configured Supabase credentials.",
            code="INVALID_TOKEN",
        )
    except jwt.ExpiredSignatureError as exc:
        raise AuthenticationError(
            message="Authentication token has expired. Please sign in again.",
            code="TOKEN_EXPIRED",
        ) from exc
    except jwt.PyJWTError as exc:
        raise AuthenticationError(
            message=f"Invalid authentication token: {exc}",
            code="INVALID_TOKEN",
        ) from exc


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    settings: Settings = Depends(get_settings),
) -> AuthenticatedUser:
    """Validate Supabase Bearer JWT and return the authenticated user."""
    if credentials is None or not credentials.credentials:
        raise AuthenticationError(
            message="Missing Bearer token. Sign in with Supabase Auth first.",
            code="AUTH_REQUIRED",
        )

    payload = _decode_supabase_jwt(credentials.credentials, settings)
    user_id = payload.get("sub")
    if not isinstance(user_id, str) or not user_id:
        raise AuthenticationError(
            message="JWT payload does not contain a valid subject (sub).",
            code="INVALID_TOKEN",
        )

    email = payload.get("email")
    role = payload.get("role")
    return AuthenticatedUser(
        user_id=user_id,
        email=email if isinstance(email, str) else None,
        role=role if isinstance(role, str) else None,
    )


def get_optional_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    settings: Settings = Depends(get_settings),
) -> AuthenticatedUser | None:
    """Return the authenticated user if a valid Bearer token is present, else None."""
    if credentials is None or not credentials.credentials:
        return None
    try:
        payload = _decode_supabase_jwt(credentials.credentials, settings)
    except AuthenticationError:
        return None
    user_id = payload.get("sub")
    if not isinstance(user_id, str) or not user_id:
        return None
    email = payload.get("email")
    role = payload.get("role")
    return AuthenticatedUser(
        user_id=user_id,
        email=email if isinstance(email, str) else None,
        role=role if isinstance(role, str) else None,
    )
