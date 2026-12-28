
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
)


class SemanticReview(BaseModel):

    model_config = ConfigDict(extra="forbid")

    candidate_id: str = Field(min_length=1)

    verdict: Literal[
        "supported",
        "unclear",
        "unsupported",
    ]

    reason: str = Field(
        min_length=1,
        max_length=500,
    )


class SemanticReviewBatch(BaseModel):

    model_config = ConfigDict(extra="forbid")

    reviews: list[SemanticReview] = Field(
        max_length=60,
    )
