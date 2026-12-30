
import pytest

from pydantic import BaseModel

from app.providers.base import (
    ProviderError,
    ProviderResult,
)

from app.providers.manager import (
    ProviderManager,
    classify_provider_error,
    is_retryable_error,
)


class SampleResponse(BaseModel):
    status: str


class FlakyProvider:

    name = "test-provider"

    def __init__(self, failures, message):
        self.failures = failures
        self.message = message
        self.calls = 0

    async def generate(
        self,
        system_prompt,
        user_prompt,
        response_model,
    ):

        self.calls += 1

        if self.calls <= self.failures:
            raise ProviderError(self.message)

        return ProviderResult(
            data=response_model(status="success"),
            provider=self.name,
            model="test-model",
        )


@pytest.mark.asyncio
async def test_temporary_failure_is_retried():

    provider = FlakyProvider(
        failures=1,
        message="Groq connection failed or timed out.",
    )

    manager = ProviderManager(
        [provider],
        retry_delay_seconds=0,
    )

    result = await manager.generate(
        "system",
        "user",
        SampleResponse,
    )

    assert result.data.status == "success"
    assert provider.calls == 2


@pytest.mark.asyncio
async def test_permanent_failure_is_not_retried():

    provider = FlakyProvider(
        failures=10,
        message="Groq request failed: HTTP 401",
    )

    manager = ProviderManager(
        [provider],
        retry_delay_seconds=0,
    )

    with pytest.raises(ProviderError):
        await manager.generate(
            "system",
            "user",
            SampleResponse,
        )

    assert provider.calls == 1


@pytest.mark.asyncio
async def test_retry_is_bounded():

    provider = FlakyProvider(
        failures=10,
        message="Groq request failed: HTTP 503",
    )

    manager = ProviderManager(
        [provider],
        retry_delay_seconds=0,
    )

    with pytest.raises(ProviderError):
        await manager.generate(
            "system",
            "user",
            SampleResponse,
        )

    assert provider.calls == 2


def test_rate_limit_does_not_trigger_immediate_retry():

    error = ProviderError(
        "Groq request failed: HTTP 429"
    )

    assert classify_provider_error(error) == "http_429"
    assert not is_retryable_error(error)
