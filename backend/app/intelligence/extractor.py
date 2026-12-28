
import json
from dataclasses import dataclass

from app.intelligence.prompts import (
    EXTRACTION_SYSTEM_PROMPT,
)
from app.providers.manager import (
    ProviderManager,
    create_provider_manager,
)
from app.schemas.analysis import AnalyzeRequest
from app.schemas.extraction import ExtractionBatch


@dataclass(frozen=True)
class ExtractionResult:

    batch: ExtractionBatch
    provider: str
    model: str


class RequirementExtractor:

    def __init__(
        self,
        manager: ProviderManager | None = None,
    ):

        self.manager = (
            manager
            if manager is not None
            else create_provider_manager()
        )

    async def extract(
        self,
        request: AnalyzeRequest,
    ) -> ExtractionResult:

        payload = {
            "requested_project_type": (
                request.project_type
            ),
            "client_request": (
                request.request_text
            ),
        }

        user_prompt = json.dumps(
            payload,
            ensure_ascii=False,
        )

        result = await self.manager.generate(
            system_prompt=EXTRACTION_SYSTEM_PROMPT,
            user_prompt=user_prompt,
            response_model=ExtractionBatch,
        )

        batch = ExtractionBatch.model_validate(
            result.data.model_dump()
        )

        if request.project_type != "auto":

            batch = batch.model_copy(
                update={
                    "project_type": request.project_type,
                }
            )

        return ExtractionResult(
            batch=batch,
            provider=result.provider,
            model=result.model,
        )
