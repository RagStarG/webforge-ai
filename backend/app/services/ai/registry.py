from app.core.config import Settings, get_settings
from app.core.exceptions import AIProviderError
from app.schemas.ai import (
    AIGenerateRequest,
    AIGenerateResponse,
    AIProviderName,
    AIProvidersResponse,
)
from app.schemas.common import AIProviderSummary
from app.services.ai.anthropic_provider import AnthropicProvider
from app.services.ai.base import AIProvider
from app.services.ai.gemini_provider import GeminiProvider
from app.services.ai.openai_compatible_provider import OpenAICompatibleProvider
from app.services.ai.openai_provider import OpenAIProvider


class AIProviderRegistry:
    """Central registry resolving AI requests to the selected provider adapter."""

    def __init__(self, settings: Settings) -> None:
        self._default_provider: AIProviderName = settings.default_ai_provider
        self._providers: dict[AIProviderName, AIProvider] = {
            "gemini": GeminiProvider(settings),
            "anthropic": AnthropicProvider(settings),
            "openai": OpenAIProvider(settings),
            "groq": OpenAICompatibleProvider(
                provider_name="groq",
                display_name="Groq (Ultra-Fast LPU)",
                base_url="https://api.groq.com/openai/v1",
                default_model="llama-3.3-70b-versatile",
                available_models=[
                    "llama-3.3-70b-versatile",
                    "llama-3.1-8b-instant",
                    "qwen-qwq-32b",
                    "mixtral-8x7b-32768",
                ],
                docs_url="https://console.groq.com/keys",
                api_key=settings.groq_api_key,
            ),
            "nvidia": OpenAICompatibleProvider(
                provider_name="nvidia",
                display_name="NVIDIA NIM",
                base_url="https://integrate.api.nvidia.com/v1",
                default_model="qwen/qwen4-35b-a3b",
                available_models=[
                    "qwen/qwen4-35b-a3b",
                    "nvidia/nemotron-3.5-lightning-30b-a3b",
                    "nvidia/nemotron-3.5-super-vl-120b-a12b",
                    "moonshotai/kimi-k3.1-pro",
                ],
                docs_url="https://build.nvidia.com/explore/discover",
                api_key=settings.nvidia_api_key,
            ),
            "kimi": OpenAICompatibleProvider(
                provider_name="kimi",
                display_name="Kimi (Moonshot AI)",
                base_url="https://api.moonshot.cn/v1",
                default_model="moonshot-v1-32k",
                available_models=[
                    "moonshot-v1-32k",
                    "moonshot-v1-8k",
                    "moonshot-v1-128k",
                    "kimi-latest",
                ],
                docs_url="https://platform.moonshot.cn/console/api-keys",
                api_key=settings.kimi_api_key,
            ),
            "deepseek": OpenAICompatibleProvider(
                provider_name="deepseek",
                display_name="DeepSeek",
                base_url="https://api.deepseek.com/v1",
                default_model="deepseek-chat",
                available_models=[
                    "deepseek-chat",
                    "deepseek-reasoner",
                ],
                docs_url="https://platform.deepseek.com/api_keys",
                api_key=settings.deepseek_api_key,
            ),
            "openrouter": OpenAICompatibleProvider(
                provider_name="openrouter",
                display_name="OpenRouter",
                base_url="https://openrouter.ai/api/v1",
                default_model="anthropic/claude-3.7-sonnet",
                available_models=[
                    "anthropic/claude-3.7-sonnet",
                    "google/gemini-2.5-pro-exp-03-25:free",
                    "deepseek/deepseek-chat-v3-0324:free",
                    "meta-llama/llama-3.3-70b-instruct:free",
                ],
                docs_url="https://openrouter.ai/keys",
                api_key=settings.openrouter_api_key,
                extra_headers={
                    "HTTP-Referer": "https://webforge.ai",
                    "X-Title": "WebForge AI",
                },
            ),
        }

    def get_provider(self, name: AIProviderName | None = None) -> AIProvider:
        target = name or self._default_provider
        provider = self._providers.get(target)
        if provider is None:
            raise AIProviderError(
                f"Unsupported AI provider '{target}'.",
                code="UNSUPPORTED_AI_PROVIDER",
                status_code=400,
            )
        return provider

    def list_providers(
        self,
        user_masked_keys: dict[str, str] | None = None,
    ) -> AIProvidersResponse:
        masked_map = user_masked_keys or {}
        return AIProvidersResponse(
            default_provider=self._default_provider,
            providers=[
                provider.info(user_masked_key=masked_map.get(provider.provider_name))
                for provider in self._providers.values()
            ],
        )

    def list_summaries(self) -> list[AIProviderSummary]:
        return [
            AIProviderSummary(
                provider=provider.provider_name,
                display_name=provider.display_name,
                configured=provider.is_configured,
                default_model=provider.default_model,
            )
            for provider in self._providers.values()
        ]

    async def generate(
        self,
        request: AIGenerateRequest,
        *,
        api_key_override: str | None = None,
    ) -> AIGenerateResponse:
        provider = self.get_provider(request.provider)
        return await provider.generate(request, api_key_override=api_key_override)


def get_ai_registry() -> AIProviderRegistry:
    """FastAPI dependency returning an AIProviderRegistry bound to current settings."""
    return AIProviderRegistry(get_settings())
