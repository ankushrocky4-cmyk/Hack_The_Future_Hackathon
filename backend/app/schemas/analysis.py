
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)


ProjectType = Literal[
    "website",
    "mobile_app",
    "software",
    "design",
    "data_ai",
    "general",
]

ProjectTypeInput = Literal[
    "auto",
    "website",
    "mobile_app",
    "software",
    "design",
    "data_ai",
    "general",
]

Priority = Literal["high", "medium", "low"]

RequirementCategory = Literal[
    "objective",
    "deliverable",
    "feature",
    "design",
    "constraint",
    "timeline",
    "budget",
    "responsibility",
    "content",
    "deployment",
    "acceptance_criteria",
    "revision",
    "other",
]

RequirementStatus = Literal["confirmed", "unclear"]

RequirementKind = Literal["requirement", "exclusion"]

VerificationStatus = Literal[
    "verified",
    "needs_review",
]


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class AnalyzeRequest(StrictModel):
    request_text: str = Field(
        min_length=1,
        max_length=15000,
    )
    project_type: ProjectTypeInput = "auto"

    @field_validator("request_text")
    @classmethod
    def validate_request_text(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Project request cannot be blank.")

        # Preserve the original text for evidence matching.
        return value


class Requirement(StrictModel):
    id: str = Field(min_length=1)
    statement: str = Field(min_length=1)
    category: RequirementCategory
    status: RequirementStatus
    kind: RequirementKind = "requirement"

    evidence: str = Field(min_length=1)

    # UTF-16 offsets for JavaScript compatibility.
    # End offset is exclusive.
    start_offset: int = Field(ge=0)
    end_offset: int = Field(gt=0)

    reason: str = Field(min_length=1)
    priority: Priority = "medium"
    verification_status: VerificationStatus

    @model_validator(mode="after")
    def validate_requirement(self):
        if self.end_offset <= self.start_offset:
            raise ValueError("Invalid evidence offsets.")

        if (
            self.status == "confirmed"
            and self.verification_status != "verified"
        ):
            raise ValueError(
                "Confirmed requirements must be verified."
            )

        return self


class MissingDecision(StrictModel):
    id: str = Field(min_length=1)
    statement: str = Field(min_length=1)
    category: RequirementCategory
    status: Literal["missing"] = "missing"

    evidence: None = None
    start_offset: None = None
    end_offset: None = None

    reason: str = Field(min_length=1)
    priority: Priority = "medium"


class ClarificationQuestion(StrictModel):
    id: str = Field(min_length=1)
    question: str = Field(min_length=1)
    priority: Priority
    reason: str = Field(min_length=1)
    related_requirement_id: str | None = None


class Deliverable(StrictModel):
    id: str = Field(min_length=1)
    title: str = Field(min_length=1)
    requirement_ids: list[str] = Field(min_length=1)
    completed: bool = False


class BriefItem(StrictModel):
    text: str = Field(min_length=1)
    status: Literal["confirmed", "to_be_confirmed"]
    requirement_ids: list[str] = Field(
        default_factory=list
    )


class BriefSection(StrictModel):
    id: str
    title: str
    items: list[BriefItem] = Field(default_factory=list)


class ProjectBrief(StrictModel):
    title: str
    sections: list[BriefSection] = Field(
        default_factory=list
    )


class VerificationSummary(StrictModel):
    confirmed_count: int = Field(ge=0)
    unclear_count: int = Field(ge=0)
    missing_count: int = Field(ge=0)
    blocked_candidates: int = Field(default=0, ge=0)
    contradictions_detected: int = Field(default=0, ge=0)


class AnalysisResponse(StrictModel):
    analysis_id: str
    original_request: str
    project_type: ProjectType

    requirements: list[Requirement]
    missing_decisions: list[MissingDecision]
    clarification_questions: list[ClarificationQuestion]
    project_brief: ProjectBrief
    deliverables: list[Deliverable]

    completeness_score: int = Field(ge=0, le=100)
    warnings: list[str] = Field(default_factory=list)
    verification_summary: VerificationSummary

    analysis_mode: Literal["live", "mock", "manual"]
    provider: Literal["gemini", "groq", "mock", "none"]

    @model_validator(mode="after")
    def validate_response_integrity(self):

        requirement_map = {
            item.id: item
            for item in self.requirements
        }

        if len(requirement_map) != len(self.requirements):
            raise ValueError("Duplicate requirement IDs.")

        missing_ids = {
            item.id for item in self.missing_decisions
        }

        if len(missing_ids) != len(self.missing_decisions):
            raise ValueError("Duplicate missing decision IDs.")

        if missing_ids.intersection(requirement_map):
            raise ValueError("Duplicate decision IDs.")

        all_ids = set(requirement_map) | missing_ids

        source_utf16 = self.original_request.encode(
            "utf-16-le"
        )

        for requirement in self.requirements:

            start = requirement.start_offset * 2
            end = requirement.end_offset * 2

            if end > len(source_utf16):
                raise ValueError("Evidence offset outside source.")

            try:
                extracted = source_utf16[start:end].decode(
                    "utf-16-le"
                )
            except UnicodeDecodeError as exc:
                raise ValueError(
                    "Invalid UTF-16 evidence boundary."
                ) from exc

            if extracted != requirement.evidence:
                raise ValueError(
                    f"Evidence mismatch: {requirement.id}"
                )

        for deliverable in self.deliverables:
            for requirement_id in deliverable.requirement_ids:

                requirement = requirement_map.get(
                    requirement_id
                )

                if (
                    requirement is None
                    or requirement.status != "confirmed"
                    or requirement.kind == "exclusion"
                ):
                    raise ValueError(
                        "Deliverable refers to an invalid "
                        "or unconfirmed requirement."
                    )

        for question in self.clarification_questions:
            if (
                question.related_requirement_id is not None
                and question.related_requirement_id
                not in all_ids
            ):
                raise ValueError(
                    "Question references unknown requirement."
                )

        for section in self.project_brief.sections:
            for item in section.items:

                if any(
                    requirement_id not in all_ids
                    for requirement_id in item.requirement_ids
                ):
                    raise ValueError(
                        "Brief references an unknown requirement."
                    )

                if item.status == "confirmed":

                    if not item.requirement_ids:
                        raise ValueError(
                            "Confirmed brief item lacks evidence."
                        )

                    for requirement_id in item.requirement_ids:

                        requirement = requirement_map.get(
                            requirement_id
                        )

                        if (
                            requirement is None
                            or requirement.status != "confirmed"
                        ):
                            raise ValueError(
                                "Confirmed brief item references "
                                "unconfirmed information."
                            )

        confirmed_count = sum(
            r.status == "confirmed"
            for r in self.requirements
        )

        unclear_count = sum(
            r.status == "unclear"
            for r in self.requirements
        )

        if (
            self.verification_summary.confirmed_count
            != confirmed_count
            or self.verification_summary.unclear_count
            != unclear_count
            or self.verification_summary.missing_count
            != len(self.missing_decisions)
        ):
            raise ValueError("Verification counts are inconsistent.")

        return self
