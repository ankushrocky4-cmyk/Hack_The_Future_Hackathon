
from pydantic import BaseModel

from app.core.config import get_settings
from app.providers.base import (
    AIProvider,
    ProviderError,
    ProviderResult,
)
from app.providers.gemini import GeminiProvider
from app.providers.groq import GroqProvider


class ProviderManager:

    def __init__(
        self,
        providers: list[AIProvider],
    ):
        self.providers = providers

    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        response_model: type[BaseModel],
    ) -> ProviderResult:

        errors = []

        for provider in self.providers:

            try:
                return await provider.generate(
                    system_prompt=system_prompt,
                    user_prompt=user_prompt,
                    response_model=response_model,
                )

            except ProviderError as exc:
                errors.append(
                    f"{provider.name}: {exc}"
                )

        if not self.providers:
            raise ProviderError(
                "No live AI provider is configured."
            )

        raise ProviderError(
            "All configured AI providers failed. "
            + " | ".join(errors)
        )


def create_provider_manager() -> ProviderManager:

    settings = get_settings()
    providers: list[AIProvider] = []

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

    return ProviderManager(providers)
