
import asyncio
import logging
import re

from pydantic import BaseModel

from app.core.config import get_settings
from app.providers.base import (
    AIProvider,
    ProviderError,
    ProviderResult,
)
from app.providers.gemini import GeminiProvider
from app.providers.groq import GroqProvider


logger = logging.getLogger("briefready.providers")


def classify_provider_error(exc: ProviderError) -> str:
    message = str(exc).lower()

    status_match = re.search(
        r"\bhttp\s+(\d{3})\b",
        message,
    )

    if status_match:
        return f"http_{status_match.group(1)}"

    if (
        "connection failed" in message
        or "timed out" in message
    ):
        return "connection_or_timeout"

    if "invalid structured response" in message:
        return "invalid_structured_response"

    return "provider_error"


def is_retryable_error(exc: ProviderError) -> bool:
    return classify_provider_error(exc) in {
        "connection_or_timeout",
        "http_408",
        "http_500",
        "http_502",
        "http_503",
        "http_504",
    }


class ProviderManager:

    def __init__(
        self,
        providers: list[AIProvider],
        retry_delay_seconds: float = 1.5,
    ):
        self.providers = providers
        self.retry_delay_seconds = retry_delay_seconds

    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        response_model: type[BaseModel],
    ) -> ProviderResult:

        if not self.providers:
            raise ProviderError(
                "No live AI provider is configured."
            )

        errors = []
        retry_candidates = []

        # First attempt: try configured providers.
        for provider in self.providers:

            try:
                return await provider.generate(
                    system_prompt=system_prompt,
                    user_prompt=user_prompt,
                    response_model=response_model,
                )

            except ProviderError as exc:

                error_type = classify_provider_error(exc)

                logger.warning(
                    "AI provider failure: provider=%s "
                    "schema=%s attempt=1 error=%s",
                    provider.name,
                    response_model.__name__,
                    error_type,
                )

                errors.append(
                    f"{provider.name}: {exc}"
                )

                if is_retryable_error(exc):
                    retry_candidates.append(provider)

        # Retry only temporary failures.
        if retry_candidates:

            await asyncio.sleep(
                self.retry_delay_seconds
            )

            for provider in retry_candidates:

                try:
                    return await provider.generate(
                        system_prompt=system_prompt,
                        user_prompt=user_prompt,
                        response_model=response_model,
                    )

                except ProviderError as exc:

                    logger.warning(
                        "AI provider failure: provider=%s "
                        "schema=%s attempt=2 error=%s",
                        provider.name,
                        response_model.__name__,
                        classify_provider_error(exc),
                    )

                    errors.append(
                        f"{provider.name}: {exc}"
                    )

        raise ProviderError(
            "All configured AI providers failed. "
            + " | ".join(errors)
        )


def create_provider_manager() -> ProviderManager:

    settings = get_settings()
    providers: list[AIProvider] = []

    # Prefer the currently working provider.
    if settings.groq_configured:

        providers.append(
            GroqProvider(
                api_key=(
                    settings.groq_api_key
                    .get_secret_value()
                ),
                model=settings.groq_model,
                timeout=settings.ai_timeout_seconds,
            )
        )

    if settings.gemini_configured:

        providers.append(
            GeminiProvider(
                api_key=(
                    settings.gemini_api_key
                    .get_secret_value()
                ),
                model=settings.gemini_model,
                timeout=settings.ai_timeout_seconds,
            )
        )

    return ProviderManager(providers)
