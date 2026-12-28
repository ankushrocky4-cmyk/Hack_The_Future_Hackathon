
import httpx
from pydantic import BaseModel, ValidationError

from app.providers.base import (
    AIProvider,
    ProviderError,
    ProviderResult,
)


class GeminiProvider(AIProvider):

    name = "gemini"

    def __init__(
        self,
        api_key: str,
        model: str,
        timeout: float = 30,
    ):

        self.api_key = api_key
        self.model = model.removeprefix("models/")
        self.timeout = timeout

    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        response_model: type[BaseModel],
    ) -> ProviderResult:

        url = (
            "https://generativelanguage.googleapis.com"
            f"/v1beta/models/{self.model}:generateContent"
        )

        payload = {
            "systemInstruction": {
                "parts": [
                    {"text": system_prompt}
                ]
            },
            "contents": [
                {
                    "role": "user",
                    "parts": [
                        {"text": user_prompt}
                    ],
                }
            ],
            "generationConfig": {
                "responseMimeType": "application/json",
                "responseJsonSchema": (
                    response_model.model_json_schema()
                ),
                "maxOutputTokens": 8192,
            },
        }

        try:
            async with httpx.AsyncClient(
                timeout=self.timeout
            ) as client:

                response = await client.post(
                    url,
                    headers={
                        "x-goog-api-key": self.api_key,
                    },
                    json=payload,
                )

                if response.status_code != 200:
                    raise ProviderError(
                        "Gemini request failed: "
                        f"HTTP {response.status_code}"
                    )

                body = response.json()

                candidate = body["candidates"][0]

                if candidate.get("finishReason") != "STOP":
                    raise ProviderError(
                        "Gemini response did not finish normally."
                    )

                parts = candidate["content"]["parts"]

                text = "".join(
                    part.get("text", "")
                    for part in parts
                    if not part.get("thought", False)
                )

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
                "Gemini connection failed or timed out."
            ) from None

        except (
            KeyError,
            IndexError,
            TypeError,
            ValidationError,
            ValueError,
        ):
            raise ProviderError(
                "Gemini returned an invalid structured response."
            ) from None
