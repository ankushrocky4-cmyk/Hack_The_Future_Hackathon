
from uuid import uuid4

from app.intelligence.extractor import (
    RequirementExtractor,
)

from app.intelligence.gap_engine import (
    analyze_gaps,
)

from app.schemas.analysis import (
    AnalyzeRequest,
    AnalysisResponse,
    VerificationSummary,
)

from app.services.brief_compiler import (
    compile_brief,
)

from app.verification.engine import (
    EvidenceVerificationEngine,
)


class AnalysisService:

    def __init__(
        self,
        extractor: RequirementExtractor | None = None,
        verifier: EvidenceVerificationEngine | None = None,
    ):

        self.extractor = (
            extractor
            if extractor is not None
            else RequirementExtractor()
        )

        self.verifier = (
            verifier
            if verifier is not None
            else EvidenceVerificationEngine()
        )

    async def analyze(
        self,
        request: AnalyzeRequest,
    ) -> AnalysisResponse:

        extraction = await self.extractor.extract(
            request
        )

        verification = await self.verifier.verify(
            original_request=request.request_text,
            candidates=extraction.batch.candidates,
        )

        requirements = verification.requirements

        gaps = analyze_gaps(
            project_type=extraction.batch.project_type,
            requirements=requirements,
        )

        compiled = compile_brief(
            requirements=requirements,
            missing_decisions=gaps.missing_decisions,
        )

        confirmed_count = sum(
            item.status == "confirmed"
            for item in requirements
        )

        unclear_count = sum(
            item.status == "unclear"
            for item in requirements
        )

        warnings = list(
            verification.warnings
        )

        if not requirements:

            warnings.append(
                "No evidence-grounded requirements "
                "could be confirmed or reviewed."
            )

        if confirmed_count == 0:

            warnings.append(
                "No requirements were confirmed. "
                "Review the original request and "
                "clarify unresolved decisions."
            )

        analysis_mode = (
            "mock"
            if extraction.provider == "mock"
            else "live"
        )

        return AnalysisResponse(
            analysis_id=str(uuid4()),
            original_request=request.request_text,
            project_type=extraction.batch.project_type,
            requirements=requirements,
            missing_decisions=gaps.missing_decisions,
            clarification_questions=(
                gaps.clarification_questions
            ),
            project_brief=compiled.project_brief,
            deliverables=compiled.deliverables,
            completeness_score=(
                gaps.completeness_score
            ),
            warnings=warnings,
            verification_summary=VerificationSummary(
                confirmed_count=confirmed_count,
                unclear_count=unclear_count,
                missing_count=len(
                    gaps.missing_decisions
                ),
                blocked_candidates=(
                    verification.blocked_candidates
                ),
                contradictions_detected=0,
            ),
            analysis_mode=analysis_mode,
            provider=extraction.provider,
        )


def get_analysis_service() -> AnalysisService:

    return AnalysisService()
