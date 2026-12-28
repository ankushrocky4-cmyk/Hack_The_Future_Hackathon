
import pytest

from pydantic import ValidationError

from app.intelligence.extractor import (
    RequirementExtractor,
)
from app.providers.manager import ProviderManager
from app.providers.mock import MockProvider
from app.schemas.analysis import AnalyzeRequest
from app.schemas.extraction import ExtractionCandidate


def sample_candidate():

    return {
        "statement": "Include a contact form",
        "category": "feature",
        "proposed_status": "confirmed",
        "kind": "requirement",
        "modality": "explicit",
        "evidence_quote": "contact form",
        "reason": "The request explicitly states this feature.",
    }


def make_extractor(candidates):

    provider = MockProvider({
        "project_type": "website",
        "candidates": candidates,
    })

    manager = ProviderManager([provider])

    return RequirementExtractor(manager)


@pytest.mark.asyncio
async def test_atomic_extraction():

    extractor = make_extractor([
        sample_candidate()
    ])

    result = await extractor.extract(
        AnalyzeRequest(
            request_text=(
                "Build a website with a contact form."
            )
        )
    )

    assert result.batch.project_type == "website"
    assert len(result.batch.candidates) == 1

    assert (
        result.batch.candidates[0].evidence_quote
        == "contact form"
    )

    assert result.provider == "mock"


@pytest.mark.asyncio
async def test_manual_project_type_override():

    extractor = make_extractor([])

    result = await extractor.extract(
        AnalyzeRequest(
            request_text="Create an application.",
            project_type="mobile_app",
        )
    )

    assert (
        result.batch.project_type
        == "mobile_app"
    )


@pytest.mark.asyncio
async def test_empty_candidate_list():

    extractor = make_extractor([])

    result = await extractor.extract(
        AnalyzeRequest(
            request_text="Hello, how are you?"
        )
    )

    assert result.batch.candidates == []


def test_empty_evidence_rejected():

    data = sample_candidate()
    data["evidence_quote"] = ""

    with pytest.raises(ValidationError):
        ExtractionCandidate(**data)


def test_invalid_status_rejected():

    data = sample_candidate()
    data["proposed_status"] = "missing"

    with pytest.raises(ValidationError):
        ExtractionCandidate(**data)


def test_exclusion_candidate():

    data = sample_candidate()

    data["statement"] = (
        "Online payments are excluded."
    )

    data["category"] = "constraint"
    data["kind"] = "exclusion"
    data["evidence_quote"] = (
        "No online payments"
    )

    candidate = ExtractionCandidate(**data)

    assert candidate.kind == "exclusion"
