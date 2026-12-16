import time

from google import genai
from google.genai import errors as genai_errors
from google.genai import types as genai_types

from app.core.config import Settings
from app.core.exceptions import AIProviderError
from app.schemas.ai import (
    AIGenerateRequest,
    AIGenerateResponse,
    AIProviderName,
    AITokenUsage,
)
from app.services.ai.base import AIProvider


class GeminiProvider(AIProvider):
    """Google Gemini implementation of the AIProvider interface."""

    provider_name: AIProviderName = "gemini"
    display_name = "Google Gemini"
    docs_url = "https://aistudio.google.com/app/apikey"

    def __init__(self, settings: Settings) -> None:
        self._api_key = settings.gemini_api_key.strip()
        self.default_model = settings.gemini_model
        self.available_models = list(
            dict.fromkeys(
                [
                    settings.gemini_model,
                    "gemini-3.5-flash-lite",
                    "gemini-3.5-flash",
                    "gemini-3.5-pro",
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
                "Gemini provider is not configured. Add your Gemini API key in Settings -> API Keys.",
                code="AI_PROVIDER_UNCONFIGURED",
                status_code=503,
            )

        model = request.model or self.default_model
        client = genai.Client(api_key=active_key)
        config = genai_types.GenerateContentConfig(
            temperature=request.temperature,
            max_output_tokens=request.max_tokens,
            system_instruction=request.system_prompt or None,
        )

        start = time.perf_counter()
        try:
            response = await client.aio.models.generate_content(
                model=model,
                contents=request.prompt,
                config=config,
            )
        except genai_errors.APIError as exc:
            raise AIProviderError(
                f"Gemini API error: {exc}",
                code="GEMINI_API_ERROR",
            ) from exc

        latency_ms = round((time.perf_counter() - start) * 1000.0, 2)
        usage_meta = getattr(response, "usage_metadata", None)
        input_tokens = getattr(usage_meta, "prompt_token_count", None)
        output_tokens = getattr(usage_meta, "candidates_token_count", None)
        total_tokens = getattr(usage_meta, "total_token_count", None)

        return AIGenerateResponse(
            provider=self.provider_name,
            model=model,
            content=response.text or "",
            usage=AITokenUsage(
                input_tokens=input_tokens,
                output_tokens=output_tokens,
                total_tokens=total_tokens,
            ),
            latency_ms=latency_ms,
        )
