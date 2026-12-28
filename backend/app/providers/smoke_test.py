
import asyncio
import time

from pydantic import BaseModel

from app.core.config import get_settings
from app.providers.base import ProviderError
from app.providers.gemini import GeminiProvider
from app.providers.groq import GroqProvider


class SmokeResponse(BaseModel):
    project: str
    status: str


async def test_provider(provider):

    print(f"\nTesting provider: {provider.name}")

    started = time.perf_counter()

    try:

        result = await provider.generate(
            system_prompt=(
                "Return only the requested JSON object."
            ),
            user_prompt=(
                "Set project to BriefReady "
                "and status to operational."
            ),
            response_model=SmokeResponse,
        )

        elapsed = time.perf_counter() - started

        print("Provider:", result.provider)
        print("Model:", result.model)
        print("Response:", result.data.model_dump())
        print(f"Latency: {elapsed:.2f} seconds")

        if (
            result.data.project == "BriefReady"
            and result.data.status == "operational"
        ):
            print("RESULT: PASSED")
        else:
            print("RESULT: UNEXPECTED CONTENT")

    except ProviderError as exc:

        print("RESULT: FAILED")
        print(str(exc))


async def main():

    settings = get_settings()

    if settings.gemini_configured:

        await test_provider(
            GeminiProvider(
                api_key=(
                    settings.gemini_api_key
                    .get_secret_value()
                ),
                model=settings.gemini_model,
                timeout=settings.ai_timeout_seconds,
            )
        )

    else:
        print("Gemini is not fully configured.")

    if settings.groq_configured:

        await test_provider(
            GroqProvider(
                api_key=(
                    settings.groq_api_key
                    .get_secret_value()
                ),
                model=settings.groq_model,
                timeout=settings.ai_timeout_seconds,
            )
        )

    else:
        print("Groq is not fully configured.")


if __name__ == "__main__":
    asyncio.run(main())
