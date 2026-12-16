import time

from anthropic import APIError, AsyncAnthropic

from app.core.config import Settings
from app.core.exceptions import AIProviderError
from app.schemas.ai import (
    AIGenerateRequest,
    AIGenerateResponse,
    AIProviderName,
    AITokenUsage,
)
from app.services.ai.base import AIProvider


class AnthropicProvider(AIProvider):
    """Anthropic Claude implementation of the AIProvider interface."""

    provider_name: AIProviderName = "anthropic"
    display_name = "Anthropic Claude"
    docs_url = "https://console.anthropic.com/settings/keys"

    def __init__(self, settings: Settings) -> None:
        self._api_key = settings.anthropic_api_key.strip()
        self.default_model = settings.anthropic_model
        self.available_models = [
            settings.anthropic_model,
            "claude-3-7-sonnet-20250219",
            "claude-3-5-haiku-20241022",
        ]
        # Preserve unique order
        self.available_models = list(dict.fromkeys(self.available_models))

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
                "Anthropic provider is not configured. Add your Anthropic API key in Settings -> API Keys.",
                code="AI_PROVIDER_UNCONFIGURED",
                status_code=503,
            )

        model = request.model or self.default_model
        client = AsyncAnthropic(api_key=active_key)
        start = time.perf_counter()

        try:
            kwargs: dict[str, object] = {
                "model": model,
                "max_tokens": request.max_tokens,
                "messages": [{"role": "user", "content": request.prompt}],
            }
            if request.system_prompt:
                kwargs["system"] = request.system_prompt

            message = await client.messages.create(**kwargs)  # type: ignore[arg-type]
        except APIError as exc:
            raise AIProviderError(
                f"Anthropic API error: {exc}",
                code="ANTHROPIC_API_ERROR",
            ) from exc

        latency_ms = round((time.perf_counter() - start) * 1000.0, 2)
        text_parts = [
            block.text
            for block in message.content
            if getattr(block, "type", None) == "text" and hasattr(block, "text")
        ]
        input_tokens = getattr(message.usage, "input_tokens", None)
        output_tokens = getattr(message.usage, "output_tokens", None)
        total_tokens = (
            (input_tokens or 0) + (output_tokens or 0)
            if input_tokens is not None or output_tokens is not None
            else None
        )

        return AIGenerateResponse(
            provider=self.provider_name,
            model=model,
            content="\n".join(text_parts),
            usage=AITokenUsage(
                input_tokens=input_tokens,
                output_tokens=output_tokens,
                total_tokens=total_tokens,
            ),
            latency_ms=latency_ms,
        )
