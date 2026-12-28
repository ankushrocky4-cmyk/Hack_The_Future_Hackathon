
import pytest
from pydantic import BaseModel

from app.providers.base import (
    AIProvider,
    ProviderError,
)
from app.providers.manager import ProviderManager
from app.providers.mock import MockProvider


class SampleResponse(BaseModel):
    message: str


class FailingProvider(AIProvider):

    name = "failing-test-provider"

    async def generate(
        self,
        system_prompt,
        user_prompt,
        response_model,
    ):

        raise ProviderError("Test failure")


@pytest.mark.asyncio
async def test_mock_provider():

    provider = MockProvider(
        {"message": "Hello BriefReady"}
    )

    result = await provider.generate(
        "System",
        "User",
        SampleResponse,
    )

    assert result.provider == "mock"
    assert result.data.message == "Hello BriefReady"


@pytest.mark.asyncio
async def test_provider_fallback():

    manager = ProviderManager([
        FailingProvider(),
        MockProvider({"message": "Fallback works"}),
    ])

    result = await manager.generate(
        "System",
        "User",
        SampleResponse,
    )

    assert result.data.message == "Fallback works"


@pytest.mark.asyncio
async def test_all_providers_fail():

    manager = ProviderManager([
        FailingProvider()
    ])

    with pytest.raises(ProviderError):

        await manager.generate(
            "System",
            "User",
            SampleResponse,
        )


@pytest.mark.asyncio
async def test_no_providers_configured():

    manager = ProviderManager([])

    with pytest.raises(
        ProviderError,
        match="No live AI provider",
    ):

        await manager.generate(
            "System",
            "User",
            SampleResponse,
        )
