
import pytest

from app.providers.manager import ProviderManager
from app.providers.mock import MockProvider

from app.schemas.extraction import (
    ExtractionCandidate,
)

from app.verification.evidence import (
    locate_evidence,
)

from app.verification.engine import (
    EvidenceVerificationEngine,
)

from app.verification.semantic import (
    SemanticVerifier,
)


def make_candidate(
    statement,
    evidence,
    category="feature",
    proposed_status="confirmed",
    kind="requirement",
    modality="explicit",
):

    return ExtractionCandidate(
        statement=statement,
        category=category,
        proposed_status=proposed_status,
        kind=kind,
        modality=modality,
        evidence_quote=evidence,
        reason="Test candidate.",
    )


def make_engine(reviews):

    provider = MockProvider({
        "reviews": reviews
    })

    manager = ProviderManager([provider])

    return EvidenceVerificationEngine(
        SemanticVerifier(manager)
    )


def supported_review(
    candidate_id="req-001",
):

    return {
        "candidate_id": candidate_id,
        "verdict": "supported",
        "reason": "Supported by original source.",
    }


def test_exact_evidence_match():

    match = locate_evidence(
        "Build a website with a contact form.",
        "contact form",
    )

    assert match is not None
    assert match.quote == "contact form"


def test_fabricated_evidence_rejected():

    match = locate_evidence(
        "Build a website.",
        "payment gateway",
    )

    assert match is None


def test_repeated_evidence_is_ambiguous():

    match = locate_evidence(
        "Website and another website. website.",
        "website",
    )

    assert match is None


def test_utf16_offsets():

    source = "\U0001f600 Build a website."

    match = locate_evidence(
        source,
        "Build",
    )

    assert match is not None
    assert match.start_offset == 3
    assert match.end_offset == 8


@pytest.mark.asyncio
async def test_supported_requirement():

    engine = make_engine([
        supported_review()
    ])

    result = await engine.verify(
        "Include a contact form.",
        [
            make_candidate(
                "Include a contact form",
                "contact form",
            )
        ],
    )

    assert len(result.requirements) == 1
    assert result.requirements[0].status == "confirmed"


@pytest.mark.asyncio
async def test_vague_requirement_is_downgraded():

    engine = make_engine([
        supported_review()
    ])

    result = await engine.verify(
        "Build a modern website.",
        [
            make_candidate(
                "Build a modern website",
                "Build a modern website",
                category="objective",
            )
        ],
    )

    assert result.requirements[0].status == "unclear"


@pytest.mark.asyncio
async def test_changed_number_is_blocked():

    engine = make_engine([])

    result = await engine.verify(
        "Complete the website in 30 days.",
        [
            make_candidate(
                "Complete in 60 days",
                "30 days",
                category="timeline",
            )
        ],
    )

    assert result.requirements == []
    assert result.blocked_candidates == 1


@pytest.mark.asyncio
async def test_optional_feature_not_confirmed():

    engine = make_engine([
        supported_review()
    ])

    result = await engine.verify(
        "Maybe add online ordering later.",
        [
            make_candidate(
                "Maybe add online ordering later",
                "Maybe add online ordering later",
                modality="optional",
            )
        ],
    )

    assert result.requirements[0].status == "unclear"


@pytest.mark.asyncio
async def test_negation_context_requires_review():

    engine = make_engine([
        supported_review()
    ])

    result = await engine.verify(
        "No online payments.",
        [
            make_candidate(
                "Include online payments",
                "online payments",
            )
        ],
    )

    assert result.requirements[0].status == "unclear"


@pytest.mark.asyncio
async def test_confirmed_exclusion():

    engine = make_engine([
        supported_review()
    ])

    result = await engine.verify(
        "No online payments.",
        [
            make_candidate(
                "Online payments are excluded",
                "No online payments",
                category="constraint",
                kind="exclusion",
            )
        ],
    )

    requirement = result.requirements[0]

    assert requirement.kind == "exclusion"
    assert requirement.status == "confirmed"


@pytest.mark.asyncio
async def test_unsupported_semantic_claim_blocked():

    engine = make_engine([
        {
            "candidate_id": "req-001",
            "verdict": "unsupported",
            "reason": "The claim adds an invented feature.",
        }
    ])

    result = await engine.verify(
        "Build a website.",
        [
            make_candidate(
                "Create a responsive React website",
                "Build a website",
            )
        ],
    )

    assert result.requirements == []
    assert result.blocked_candidates == 1


@pytest.mark.asyncio
async def test_missing_semantic_review():

    engine = make_engine([])

    result = await engine.verify(
        "Include a contact form.",
        [
            make_candidate(
                "Include a contact form",
                "contact form",
            )
        ],
    )

    assert result.requirements[0].status == "unclear"

    assert (
        result.requirements[0].verification_status
        == "needs_review"
    )


@pytest.mark.asyncio
async def test_duplicate_candidate_blocked():

    engine = make_engine([
        supported_review()
    ])

    candidate = make_candidate(
        "Include a contact form",
        "contact form",
    )

    result = await engine.verify(
        "Include a contact form.",
        [candidate, candidate],
    )

    assert len(result.requirements) == 1
    assert result.blocked_candidates == 1
@pytest.mark.asyncio
async def test_clear_deliverable_with_vague_modifier():

    engine = make_engine([
        supported_review()
    ])

    result = await engine.verify(
        "Need a modern website for my bakery.",
        [
            make_candidate(
                "Website for my bakery",
                "modern website for my bakery",
                category="deliverable",
            )
        ],
    )

    assert result.requirements[0].status == "confirmed"    
