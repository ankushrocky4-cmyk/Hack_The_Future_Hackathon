
import json

import httpx
from pydantic import BaseModel, ValidationError

from app.providers.base import (
    AIProvider,
    ProviderError,
    ProviderResult,
)


class GroqProvider(AIProvider):

    name = "groq"

    def __init__(
        self,
        api_key: str,
        model: str,
        timeout: float = 30,
    ):

        self.api_key = api_key
        self.model = model
        self.timeout = timeout

    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        response_model: type[BaseModel],
    ) -> ProviderResult:

        schema = json.dumps(
            response_model.model_json_schema()
        )

        payload = {
            "model": self.model,
            "messages": [
                {
                    "role": "system",
                    "content": (
                        system_prompt
                        + "\nReturn only valid JSON matching "
                        + "the following schema:\n"
                        + schema
                    ),
                },
                {
                    "role": "user",
                    "content": user_prompt,
                },
            ],
            "response_format": {
                "type": "json_object"
            },
        }

        try:
            async with httpx.AsyncClient(
                timeout=self.timeout
            ) as client:

                response = await client.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={
                        "Authorization": (
                            f"Bearer {self.api_key}"
                        ),
                    },
                    json=payload,
                )

                if response.status_code != 200:
                    raise ProviderError(
                        "Groq request failed: "
                        f"HTTP {response.status_code}"
                    )

                choice = response.json()["choices"][0]

                if choice.get("finish_reason") != "stop":
                    raise ProviderError(
                        "Groq response did not finish normally."
                    )

                text = choice["message"]["content"]

                validated = (
                    response_model.model_validate_json(text)
                )

                return ProviderResult(
                    data=validated,
                    provider=self.name,
                    model=self.model,
                )

        except httpx.RequestError:
            raise ProviderError(
                "Groq connection failed or timed out."
            ) from None

        except (
            KeyError,
            IndexError,
            TypeError,
            ValidationError,
            ValueError,
        ):
            raise ProviderError(
                "Groq returned an invalid structured response."
            ) from None
