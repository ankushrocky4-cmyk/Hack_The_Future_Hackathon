
import os
from functools import lru_cache
from pathlib import Path

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    gemini_api_key: SecretStr = SecretStr("")
    groq_api_key: SecretStr = SecretStr("")

    gemini_model: str = ""
    groq_model: str = ""

    ai_timeout_seconds: float = Field(
        default=30,
        ge=5,
        le=120,
    )

    model_config = SettingsConfigDict(
        extra="ignore",
        env_file_encoding="utf-8-sig",
    )

    @property
    def gemini_configured(self) -> bool:
        return bool(
            self.gemini_api_key.get_secret_value()
            and self.gemini_model
        )

    @property
    def groq_configured(self) -> bool:
        return bool(
            self.groq_api_key.get_secret_value()
            and self.groq_model
        )


def resolve_env_file() -> Path:

    custom_path = os.getenv("BRIEFREADY_ENV_FILE")

    if custom_path:
        return Path(custom_path)

    local_app_data = os.getenv("LOCALAPPDATA")

    if local_app_data:
        return (
            Path(local_app_data)
            / "BriefReady"
            / ".env"
        )

    return Path(__file__).resolve().parents[2] / ".env"


@lru_cache
def get_settings() -> Settings:

    return Settings(
        _env_file=resolve_env_file()
    )
