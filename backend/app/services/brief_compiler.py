
from dataclasses import dataclass

from app.schemas.analysis import (
    BriefItem,
    BriefSection,
    Deliverable,
    MissingDecision,
    ProjectBrief,
    Requirement,
)


SECTION_CONFIG = (
    (
        "objective",
        "Project objective",
        {"objective"},
    ),
    (
        "scope",
        "Confirmed deliverables and features",
        {"deliverable", "feature"},
    ),
    (
        "design",
        "Design requirements",
        {"design"},
    ),
    (
        "responsibilities",
        "Responsibilities and content",
        {"responsibility", "content"},
    ),
    (
        "timeline",
        "Timeline",
        {"timeline"},
    ),
    (
        "budget",
        "Budget",
        {"budget"},
    ),
    (
        "constraints",
        "Constraints and deployment",
        {"constraint", "deployment", "revision"},
    ),
    (
        "acceptance",
        "Acceptance criteria",
        {"acceptance_criteria"},
    ),
    (
        "other",
        "Other confirmed requirements",
        {"other"},
    ),
)


@dataclass(frozen=True)
class CompiledBrief:

    project_brief: ProjectBrief
    deliverables: list[Deliverable]


def compile_brief(
    requirements: list[Requirement],
    missing_decisions: list[MissingDecision],
) -> CompiledBrief:

    confirmed = [
        item
        for item in requirements
        if item.status == "confirmed"
    ]

    positive = [
        item
        for item in confirmed
        if item.kind == "requirement"
    ]

    exclusions = [
        item
        for item in confirmed
        if item.kind == "exclusion"
    ]

    sections = []

    for section_id, title, categories in SECTION_CONFIG:

        items = [
            BriefItem(
                text=requirement.statement,
                status="confirmed",
                requirement_ids=[
                    requirement.id
                ],
            )
            for requirement in positive
            if requirement.category in categories
        ]

        if items:

            sections.append(
                BriefSection(
                    id=section_id,
                    title=title,
                    items=items,
                )
            )

    if exclusions:

        sections.append(
            BriefSection(
                id="exclusions",
                title="Explicit exclusions",
                items=[
                    BriefItem(
                        text=requirement.statement,
                        status="confirmed",
                        requirement_ids=[
                            requirement.id
                        ],
                    )
                    for requirement in exclusions
                ],
            )
        )

    unresolved_items = []

    for requirement in requirements:

        if requirement.status == "unclear":

            unresolved_items.append(
                BriefItem(
                    text=(
                        "To be confirmed: "
                        + requirement.statement
                    ),
                    status="to_be_confirmed",
                    requirement_ids=[
                        requirement.id
                    ],
                )
            )

    for decision in missing_decisions:

        unresolved_items.append(
            BriefItem(
                text=(
                    "To be confirmed: "
                    + decision.statement
                ),
                status="to_be_confirmed",
                requirement_ids=[
                    decision.id
                ],
            )
        )

    if unresolved_items:

        sections.append(
            BriefSection(
                id="unresolved",
                title="Unresolved decisions",
                items=unresolved_items,
            )
        )

    deliverables = []

    for requirement in positive:

        if requirement.category not in {
            "deliverable",
            "feature",
        }:
            continue

        deliverables.append(
            Deliverable(
                id=f"deliverable-{requirement.id}",
                title=requirement.statement,
                requirement_ids=[
                    requirement.id
                ],
                completed=False,
            )
        )

    return CompiledBrief(
        project_brief=ProjectBrief(
            title="Project brief",
            sections=sections,
        ),
        deliverables=deliverables,
    )
