
from pydantic import BaseModel

from app.providers.base import (
    AIProvider,
    ProviderResult,
)


class MockProvider(AIProvider):

    name = "mock"

    def __init__(self, fixture: dict):
        self.fixture = fixture

    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        response_model: type[BaseModel],
    ) -> ProviderResult:

        return ProviderResult(
            data=response_model.model_validate(
                self.fixture
            ),
            provider=self.name,
            model="offline-test-fixture",
        )
