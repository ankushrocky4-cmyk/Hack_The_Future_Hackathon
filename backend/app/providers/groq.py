
import re

import httpx
from pydantic import BaseModel, ValidationError

from app.providers.base import (
    AIProvider,
    ProviderError,
    ProviderResult,
)


def build_strict_schema(
    response_model: type[BaseModel],
) -> dict:

    original = response_model.model_json_schema()
    definitions = original.get("$defs", {})

    def normalize(node: dict) -> dict:

        if "$ref" in node:
            name = node["$ref"].split("/")[-1]

            return normalize(definitions[name])

        cleaned = {}

        for key in (
            "type",
            "enum",
            "const",
        ):
            if key in node:
                cleaned[key] = node[key]

        if "properties" in node:

            properties = {
                name: normalize(value)
                for name, value
                in node["properties"].items()
            }

            cleaned["type"] = "object"
            cleaned["properties"] = properties
            cleaned["required"] = list(properties)
            cleaned["additionalProperties"] = False

        if "items" in node:
            cleaned["items"] = normalize(
                node["items"]
            )

        if "anyOf" in node:
            cleaned["anyOf"] = [
                normalize(option)
                for option in node["anyOf"]
            ]

        if "oneOf" in node:
            cleaned["anyOf"] = [
                normalize(option)
                for option in node["oneOf"]
            ]

        return cleaned

    return normalize(original)


def safe_error_code(response: httpx.Response) -> str:

    try:

        error = response.json().get("error", {})

        if not isinstance(error, dict):
            return "unknown_error"

        code = str(
            error.get("code")
            or error.get("type")
            or "unknown_error"
        )

        if re.fullmatch(
            r"[a-zA-Z0-9_.-]{1,80}",
            code,
        ):
            return code

    except (ValueError, AttributeError):
        pass

    return "unknown_error"


class GroqProvider(AIProvider):

    name = "groq"

    STRICT_SCHEMA_MODELS = {
        "openai/gpt-oss-20b",
        "openai/gpt-oss-120b",
        "qwen/qwen3.8-27b",
    }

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

        if self.model not in self.STRICT_SCHEMA_MODELS:
            raise ProviderError(
                "Configured Groq model has not been "
                "enabled for strict structured outputs."
            )

        schema = build_strict_schema(response_model)

        payload = {
            "model": self.model,
            "messages": [
                {
                    "role": "system",
                    "content": system_prompt,
                },
                {
                    "role": "user",
                    "content": user_prompt,
                },
            ],
            "max_completion_tokens": 8192,
            "response_format": {
                "type": "json_schema",
                "json_schema": {
                    "name": response_model.__name__,
                    "strict": True,
                    "schema": schema,
                },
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

                    code = safe_error_code(response)

                    raise ProviderError(
                        "Groq request failed: "
                        f"HTTP {response.status_code}, "
                        f"code={code}"
                    )

                choice = response.json()["choices"][0]

                if choice.get("finish_reason") != "stop":
                    raise ProviderError(
                        "Groq response did not finish normally."
                    )

                message = choice["message"]

                if message.get("refusal"):
                    raise ProviderError(
                        "Groq declined the generation request."
                    )

                text = message["content"]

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
            ValueError,
            ValidationError,
        ):
            raise ProviderError(
                "Groq returned an invalid structured response."
            ) from None
