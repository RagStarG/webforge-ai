from functools import lru_cache
from typing import Annotated, Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables and backend/.env."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_name: str = "WebForge AI API"
    app_version: str = "0.1.0"
    environment: Literal["development", "staging", "production"] = "development"
    debug: bool = False

    host: str = "0.0.0.0"
    port: int = 8000
    cors_origins: Annotated[list[str], NoDecode] = Field(
        default_factory=lambda: ["http://localhost:3000"]
    )

    database_url: str = (
        "postgresql+psycopg://postgres:postgres@localhost:5432/webforge"
    )
    db_pool_size: int = 5
    db_max_overflow: int = 10
    db_echo: bool = False

    supabase_url: str = ""
    supabase_jwt_secret: str = ""
    supabase_jwt_audience: str = "authenticated"

    default_ai_provider: Literal[
        "anthropic",
        "gemini",
        "openai",
        "groq",
        "nvidia",
        "kimi",
        "deepseek",
        "openrouter",
    ] = "gemini"

    anthropic_api_key: str = ""
    anthropic_model: str = "claude-sonnet-4-20250514"

    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.5-flash-lite"

    openai_api_key: str = ""
    openai_model: str = "gpt-4.1"

    groq_api_key: str = ""
    nvidia_api_key: str = ""
    kimi_api_key: str = ""
    deepseek_api_key: str = ""
    openrouter_api_key: str = ""

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: object) -> list[str]:
        if isinstance(value, str):
            stripped = value.strip()
            if not stripped:
                return ["http://localhost:3000"]
            if stripped.startswith("["):
                import json

                parsed = json.loads(stripped)
                if isinstance(parsed, list):
                    return [str(item).strip() for item in parsed if str(item).strip()]
            return [origin.strip() for origin in stripped.split(",") if origin.strip()]
        if isinstance(value, list):
            return [str(item).strip() for item in value if str(item).strip()]
        return ["http://localhost:3000"]

    @property
    def is_supabase_auth_configured(self) -> bool:
        has_secret = bool(
            self.supabase_jwt_secret
            and self.supabase_jwt_secret != "your-supabase-jwt-secret"
        )
        has_url = bool(
            self.supabase_url
            and "your-project-ref.supabase.co" not in self.supabase_url
        )
        return has_secret or has_url


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return a cached Settings instance."""
    return Settings()
