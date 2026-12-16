import time

from openai import AsyncOpenAI, OpenAIError

from app.core.config import Settings
from app.core.exceptions import AIProviderError
from app.schemas.ai import (
    AIGenerateRequest,
    AIGenerateResponse,
    AIProviderName,
    AITokenUsage,
)
from app.services.ai.base import AIProvider


class OpenAIProvider(AIProvider):
    """OpenAI implementation of the AIProvider interface."""

    provider_name: AIProviderName = "openai"
    display_name = "OpenAI"
    docs_url = "https://platform.openai.com/api-keys"

    def __init__(self, settings: Settings) -> None:
        self._api_key = settings.openai_api_key.strip()
        self.default_model = settings.openai_model
        self.available_models = list(
            dict.fromkeys(
                [
                    settings.openai_model,
                    "gpt-4.1",
                    "gpt-4o",
                    "o4-mini",
                ]
            )
        )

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
                "OpenAI provider is not configured. Add your OpenAI API key in Settings -> API Keys.",
                code="AI_PROVIDER_UNCONFIGURED",
                status_code=503,
            )

        model = request.model or self.default_model
        client = AsyncOpenAI(api_key=active_key)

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
                f"OpenAI API error: {exc}",
                code="OPENAI_API_ERROR",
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
