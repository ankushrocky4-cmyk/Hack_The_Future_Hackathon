
from abc import ABC, abstractmethod
from dataclasses import dataclass

from pydantic import BaseModel


class ProviderError(RuntimeError):
    pass


@dataclass(frozen=True)
class ProviderResult:

    data: BaseModel
    provider: str
    model: str


class AIProvider(ABC):

    name: str

    @abstractmethod
    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        response_model: type[BaseModel],
    ) -> ProviderResult:

        raise NotImplementedError
