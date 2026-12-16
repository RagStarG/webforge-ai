import base64
import hashlib
from functools import lru_cache

from cryptography.fernet import Fernet, InvalidToken

from app.core.config import get_settings


@lru_cache(maxsize=1)
def _get_fernet() -> Fernet:
    """Derive a deterministic Fernet key from backend secret/JWT config for at-rest encryption."""
    settings = get_settings()
    seed = (
        settings.supabase_jwt_secret
        or settings.database_url
        or "webforge-local-dev-encryption-seed"
    )
    digest = hashlib.sha256(seed.encode("utf-8")).digest()
    key = base64.urlsafe_b64encode(digest)
    return Fernet(key)


def encrypt_secret(plaintext: str) -> str:
    """Encrypt an API key before storing it in PostgreSQL."""
    return _get_fernet().encrypt(plaintext.encode("utf-8")).decode("utf-8")


def decrypt_secret(ciphertext: str) -> str | None:
    """Decrypt a stored API key; returns None if decryption fails."""
    try:
        return _get_fernet().decrypt(ciphertext.encode("utf-8")).decode("utf-8")
    except InvalidToken:
        return None


def mask_secret(plaintext: str) -> str:
    """Return a safe display mask (e.g. 'gsk_••••89ab') without exposing the key."""
    stripped = plaintext.strip()
    if len(stripped) <= 8:
        return "••••"
    return f"{stripped[:4]}••••{stripped[-4:]}"
