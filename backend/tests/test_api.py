
from fastapi.testclient import TestClient

from app.main import app

from app.intelligence.extractor import (
    RequirementExtractor,
)

from app.providers.base import (
    ProviderError,
)

from app.providers.manager import (
    ProviderManager,
)

from app.providers.mock import (
    MockProvider,
)

from app.services.analysis_service import (
    AnalysisService,
    get_analysis_service,
)

from app.verification.engine import (
    EvidenceVerificationEngine,
)

from app.verification.semantic import (
    SemanticVerifier,
)


client = TestClient(app)


def test_health_endpoint():

    response = client.get(
        "/api/v1/health"
    )

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_blank_analysis_request():

    response = client.post(
        "/api/v1/analyze",
        json={"request_text": "   "},
    )

    assert response.status_code == 422


def test_complete_analysis_workflow():

    extractor = RequirementExtractor(
        ProviderManager([
            MockProvider({
                "project_type": "website",
                "candidates": [
                    {
                        "statement": "Include a contact form",
                        "category": "feature",
                        "proposed_status": "confirmed",
                        "kind": "requirement",
                        "modality": "explicit",
                        "evidence_quote": "contact form",
                        "reason": "Explicit feature.",
                    }
                ],
            })
        ])
    )

    verifier = EvidenceVerificationEngine(
        SemanticVerifier(
            ProviderManager([
                MockProvider({
                    "reviews": [
                        {
                            "candidate_id": "req-001",
                            "verdict": "supported",
                            "reason": "Supported by evidence.",
                        }
                    ],
                })
            ])
        )
    )

    service = AnalysisService(
        extractor=extractor,
        verifier=verifier,
    )

    app.dependency_overrides[
        get_analysis_service
    ] = lambda: service

    try:

        response = client.post(
            "/api/v1/analyze",
            json={
                "request_text": (
                    "Build a website with a contact form."
                )
            },
        )

        assert response.status_code == 200

        data = response.json()

        assert data["analysis_mode"] == "mock"

        assert (
            data["verification_summary"]["confirmed_count"]
            == 1
        )

        assert len(data["deliverables"]) == 1

        assert data["missing_decisions"]

        assert data["clarification_questions"]

        assert data["project_brief"]["sections"]

    finally:

        app.dependency_overrides.clear()


def test_provider_failure_returns_503():

    class FailedService:

        async def analyze(self, request):

            raise ProviderError(
                "Test provider failure"
            )

    app.dependency_overrides[
        get_analysis_service
    ] = lambda: FailedService()

    try:

        response = client.post(
            "/api/v1/analyze",
            json={
                "request_text": "Build a website.",
            },
        )

        assert response.status_code == 503

    finally:

        app.dependency_overrides.clear()
