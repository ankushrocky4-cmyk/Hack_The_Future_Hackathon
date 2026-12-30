
from app.intelligence.gap_engine import (
    analyze_gaps,
)

from app.schemas.analysis import (
    Requirement,
)

from app.services.brief_compiler import (
    compile_brief,
)


def make_requirement(
    requirement_id="req-001",
    statement="Include a contact form",
    category="feature",
    status="confirmed",
    kind="requirement",
):

    return Requirement(
        id=requirement_id,
        statement=statement,
        category=category,
        status=status,
        kind=kind,
        evidence=statement,
        start_offset=0,
        end_offset=len(statement),
        reason="Test requirement.",
        priority="medium",
        verification_status=(
            "verified"
            if status == "confirmed"
            else "needs_review"
        ),
    )


def test_missing_budget_detected():

    result = analyze_gaps(
        "website",
        [make_requirement()],
    )

    assert any(
        item.id == "missing-budget"
        for item in result.missing_decisions
    )


def test_project_specific_website_gaps():

    result = analyze_gaps(
        "website",
        [make_requirement()],
    )

    ids = {
        item.id
        for item in result.missing_decisions
    }

    assert "missing-pages" in ids
    assert "missing-hosting" in ids


def test_mobile_template_does_not_add_website_pages():

    result = analyze_gaps(
        "mobile_app",
        [],
    )

    ids = {
        item.id
        for item in result.missing_decisions
    }

    assert "missing-platform" in ids
    assert "missing-pages" not in ids


def test_completeness_and_question_limit():

    result = analyze_gaps(
        "website",
        [],
    )

    assert result.completeness_score == 0
    assert len(
        result.clarification_questions
    ) <= 7


def test_compiler_excludes_unclear_features():

    confirmed = make_requirement()

    unclear = make_requirement(
        requirement_id="req-002",
        statement="Maybe add online ordering",
        status="unclear",
    )

    result = compile_brief(
        [confirmed, unclear],
        [],
    )

    assert len(result.deliverables) == 1

    assert result.deliverables[0].title == (
        "Include a contact form"
    )

    assert any(
        section.id == "unresolved"
        for section in result.project_brief.sections
    )


def test_exclusions_not_in_checklist():

    exclusion = make_requirement(
        statement="No online payments",
        category="constraint",
        kind="exclusion",
    )

    result = compile_brief(
        [exclusion],
        [],
    )

    assert result.deliverables == []

    assert any(
        section.id == "exclusions"
        for section in result.project_brief.sections
    )
