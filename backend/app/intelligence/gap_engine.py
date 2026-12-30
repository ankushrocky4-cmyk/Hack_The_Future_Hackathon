
import re
from dataclasses import dataclass

from app.intelligence.templates import (
    DecisionSlot,
    get_decision_slots,
)

from app.schemas.analysis import (
    ClarificationQuestion,
    MissingDecision,
    Requirement,
)


@dataclass(frozen=True)
class GapAnalysis:

    missing_decisions: list[MissingDecision]
    clarification_questions: list[ClarificationQuestion]
    completeness_score: int


PRIORITY_VALUE = {
    "high": 3,
    "medium": 2,
    "low": 1,
}


CATEGORY_QUESTIONS = {
    "objective": "Could you clarify the expected project outcome",
    "deliverable": "Could you specify the exact deliverable or scope",
    "feature": "Should this feature be included, excluded or deferred",
    "design": "What specific design preferences or examples should we follow",
    "timeline": "What exact deadline should we agree on",
    "budget": "What budget or pricing limit should we use",
    "responsibility": "Who will be responsible for this task",
    "content": "Could you clarify who provides this content",
    "constraint": "Could you clarify the exact constraint",
    "deployment": "Could you clarify the deployment requirements",
    "acceptance_criteria": "How should completion be measured",
}


def matches_slot(
    requirement: Requirement,
    slot: DecisionSlot,
) -> bool:

    if requirement.category not in slot.categories:
        return False

    if slot.pattern is None:
        return True

    text = (
        requirement.statement
        + " "
        + requirement.evidence
    )

    return bool(
        re.search(
            slot.pattern,
            text,
            flags=re.IGNORECASE,
        )
    )


def priority_for_weight(
    weight: int,
) -> str:

    if weight >= 15:
        return "high"

    if weight >= 10:
        return "medium"

    return "low"


def analyze_gaps(
    project_type: str,
    requirements: list[Requirement],
) -> GapAnalysis:

    slots = get_decision_slots(
        project_type
    )

    missing_decisions = []
    ranked_questions = []

    total_weight = sum(
        slot.weight
        for slot in slots
    )

    resolved_weight = 0

    for slot in slots:

        matched = [
            requirement
            for requirement in requirements
            if matches_slot(requirement, slot)
        ]

        if matched:

            confirmed = any(
                item.status == "confirmed"
                and (
                    item.kind != "exclusion"
                    or slot.category != "deliverable"
                )
                for item in matched
            )

            unresolved = any(
                item.status == "unclear"
                for item in matched
            )

            if confirmed and not unresolved:
                resolved_weight += slot.weight

            continue

        decision_id = f"missing-{slot.id}"

        priority = priority_for_weight(
            slot.weight
        )

        missing_decisions.append(
            MissingDecision(
                id=decision_id,
                statement=slot.label,
                category=slot.category,
                reason=(
                    "No verified requirement covering "
                    "this decision was found in the request."
                ),
                priority=priority,
            )
        )

        ranked_questions.append(
            (
                slot.weight,
                ClarificationQuestion(
                    id=f"question-{slot.id}",
                    question=slot.question,
                    priority=priority,
                    related_requirement_id=decision_id,
                    reason=(
                        "Clarifying this decision reduces "
                        "project scope or planning uncertainty."
                    ),
                ),
            )
        )

    for requirement in requirements:

        if requirement.status != "unclear":
            continue

        matching_weights = [
            slot.weight
            for slot in slots
            if matches_slot(requirement, slot)
        ]

        importance = max(
            matching_weights,
            default=10,
        )

        importance += (
            PRIORITY_VALUE[requirement.priority]
        )

        prefix = CATEGORY_QUESTIONS.get(
            requirement.category,
            "Could you clarify this requirement",
        )

        question = (
            f'{prefix}: "{requirement.statement}"?'
        )

        ranked_questions.append(
            (
                importance,
                ClarificationQuestion(
                    id=f"question-{requirement.id}",
                    question=question,
                    priority=requirement.priority,
                    related_requirement_id=requirement.id,
                    reason=(
                        "This item was stated but could "
                        "not be confirmed unambiguously."
                    ),
                ),
            )
        )

    ranked_questions.sort(
        key=lambda item: (
            PRIORITY_VALUE[item[1].priority],
            item[0],
        ),
        reverse=True,
    )

    selected_questions = []
    seen_questions = set()

    for _, question in ranked_questions:

        key = question.question.casefold()

        if key in seen_questions:
            continue

        seen_questions.add(key)
        selected_questions.append(question)

        if len(selected_questions) == 7:
            break

    completeness = (
        round(
            100 * resolved_weight / total_weight
        )
        if total_weight
        else 0
    )

    return GapAnalysis(
        missing_decisions=missing_decisions,
        clarification_questions=selected_questions,
        completeness_score=completeness,
    )
