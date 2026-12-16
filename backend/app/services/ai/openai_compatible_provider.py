import time

from openai import AsyncOpenAI, OpenAIError

from app.core.exceptions import AIProviderError
from app.schemas.ai import (
    AIGenerateRequest,
    AIGenerateResponse,
    AIProviderName,
    AITokenUsage,
)
from app.services.ai.base import AIProvider


class OpenAICompatibleProvider(AIProvider):
    """Reusable adapter for OpenAI-compatible AI APIs (Groq, NVIDIA NIM, Kimi, DeepSeek, OpenRouter)."""

    def __init__(
        self,
        *,
        provider_name: AIProviderName,
        display_name: str,
        base_url: str,
        default_model: str,
        available_models: list[str],
        docs_url: str = "",
        api_key: str = "",
        extra_headers: dict[str, str] | None = None,
    ) -> None:
        self.provider_name = provider_name
        self.display_name = display_name
        self._base_url = base_url
        self.default_model = default_model
        self.available_models = list(dict.fromkeys([default_model, *available_models]))
        self.docs_url = docs_url
        self._api_key = api_key.strip()
        self._extra_headers = extra_headers or {}

    @property
    def is_configured(self) -> bool:
        return bool(self._api_key)

    async def generate(
        self,
        request: AIGenerateRequest,
        *,
        api_key_override: str | None = None,
    ) -> AIGenerateResponse:
        active_key = (api_key_override or self._api_key).strip()
        if not active_key:
            raise AIProviderError(
                f"{self.display_name} requires an API key. Add your own key in Settings -> API Keys.",
                code="AI_PROVIDER_UNCONFIGURED",
                status_code=503,
            )

        model = request.model or self.default_model
        client = AsyncOpenAI(
            api_key=active_key,
            base_url=self._base_url,
            default_headers=self._extra_headers or None,
        )

        messages: list[dict[str, str]] = []
        if request.system_prompt:
            messages.append({"role": "system", "content": request.system_prompt})
        messages.append({"role": "user", "content": request.prompt})

        start = time.perf_counter()
        try:
            completion = await client.chat.completions.create(
                model=model,
                messages=messages,  # type: ignore[arg-type]
                temperature=request.temperature,
                max_tokens=request.max_tokens,
            )
        except OpenAIError as exc:
            raise AIProviderError(
                f"{self.display_name} API error: {exc}",
                code=f"{self.provider_name.upper()}_API_ERROR",
            ) from exc

        latency_ms = round((time.perf_counter() - start) * 1000.0, 2)
        content = ""
        if completion.choices:
            content = completion.choices[0].message.content or ""

        usage = completion.usage
        return AIGenerateResponse(
            provider=self.provider_name,
            model=model,
            content=content,
            usage=AITokenUsage(
                input_tokens=getattr(usage, "prompt_tokens", None),
                output_tokens=getattr(usage, "completion_tokens", None),
                total_tokens=getattr(usage, "total_tokens", None),
            ),
            latency_ms=latency_ms,
        )
