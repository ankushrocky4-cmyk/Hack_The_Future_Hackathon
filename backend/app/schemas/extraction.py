
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.analysis import (
    ProjectType,
    RequirementCategory,
)


class ExtractionCandidate(BaseModel):

    model_config = ConfigDict(extra="forbid")

    statement: str = Field(
        min_length=1,
        max_length=500,
    )

    category: RequirementCategory

    proposed_status: Literal[
        "confirmed",
        "unclear",
    ]

    kind: Literal[
        "requirement",
        "exclusion",
    ]

    modality: Literal[
        "explicit",
        "optional",
        "conditional",
        "ambiguous",
    ]

    evidence_quote: str = Field(
        min_length=1,
        max_length=2000,
    )

    reason: str = Field(
        min_length=1,
        max_length=500,
    )


class ExtractionBatch(BaseModel):

    model_config = ConfigDict(extra="forbid")

    project_type: ProjectType

    candidates: list[ExtractionCandidate] = Field(
        max_length=60,
    )
