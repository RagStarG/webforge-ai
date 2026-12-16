from typing import Literal

from pydantic import BaseModel, Field

AIProviderName = Literal[
    "anthropic",
    "gemini",
    "openai",
    "groq",
    "nvidia",
    "kimi",
    "deepseek",
    "openrouter",
]


class AIProviderInfo(BaseModel):
    provider: AIProviderName
    display_name: str
    configured: bool
    key_source: Literal["user", "env"] | None = None
    masked_key: str | None = None
    default_model: str
    available_models: list[str]
    docs_url: str = ""


class AIProvidersResponse(BaseModel):
    default_provider: AIProviderName
    providers: list[AIProviderInfo]


class UserApiKeyUpsert(BaseModel):
    provider: AIProviderName
    api_key: str = Field(min_length=6, max_length=512)


class UserApiKeyStatus(BaseModel):
    provider: AIProviderName
    configured: bool
    masked_key: str | None = None


class AIGenerateRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=30000)
    provider: AIProviderName | None = None
    model: str | None = Field(default=None, min_length=1, max_length=120)
    system_prompt: str | None = Field(default=None, max_length=10000)
    temperature: float = Field(default=0.2, ge=0.0, le=2.0)
    max_tokens: int = Field(default=2048, ge=64, le=16384)


class AITokenUsage(BaseModel):
    input_tokens: int | None = None
    output_tokens: int | None = None
    total_tokens: int | None = None


class AIGenerateResponse(BaseModel):
    provider: AIProviderName
    model: str
    content: str
    usage: AITokenUsage
    latency_ms: float
