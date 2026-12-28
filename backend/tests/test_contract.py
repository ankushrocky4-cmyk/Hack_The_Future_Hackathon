import pytest

from pydantic import ValidationError

from app.schemas.analysis import (
    AnalyzeRequest,
    Requirement,
    MissingDecision,
)


def make_requirement():
    return {
        "id": "req-1",
        "statement": "Include a contact form",
        "category": "feature",
        "status": "confirmed",
        "kind": "requirement",
        "evidence": "contact form",
        "start_offset": 0,
        "end_offset": 12,
        "reason": "Explicitly requested",
        "priority": "high",
        "verification_status": "verified",
    }


def test_valid_request():
    request = AnalyzeRequest(
        request_text="Build a website"
    )

    assert request.project_type == "auto"


def test_blank_request_is_rejected():
    with pytest.raises(ValidationError):
        AnalyzeRequest(request_text="   ")


def test_original_whitespace_is_preserved():
    text = "  Build a website  "

    request = AnalyzeRequest(request_text=text)

    assert request.request_text == text


def test_confirmed_requirement():
    requirement = Requirement(**make_requirement())

    assert requirement.status == "confirmed"


def test_unverified_confirmation_is_rejected():
    data = make_requirement()
    data["verification_status"] = "needs_review"

    with pytest.raises(ValidationError):
        Requirement(**data)


def test_invalid_offsets_are_rejected():
    data = make_requirement()
    data["end_offset"] = 0

    with pytest.raises(ValidationError):
        Requirement(**data)


def test_missing_decision_has_no_evidence():
    decision = MissingDecision(
        id="missing-1",
        statement="Project budget",
        category="budget",
        reason="Budget not specified.",
        priority="high",
    )

    assert decision.evidence is None


def test_missing_decision_rejects_fake_evidence():
    with pytest.raises(ValidationError):
        MissingDecision(
            id="missing-1",
            statement="Project budget",
            category="budget",
            reason="Budget not specified.",
            evidence="10000",
        )