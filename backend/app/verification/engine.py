
from collections import Counter
from dataclasses import dataclass

from app.providers.base import ProviderError

from app.schemas.analysis import Requirement

from app.schemas.extraction import (
    ExtractionCandidate,
)

from app.verification.evidence import (
    EvidenceMatch,
    locate_evidence,
)

from app.verification.guards import (
    GuardResult,
    evaluate_guards,
)

from app.verification.semantic import (
    SemanticVerifier,
)


@dataclass(frozen=True)
class CheckedCandidate:

    candidate_id: str
    candidate: ExtractionCandidate
    evidence: EvidenceMatch
    guards: GuardResult


@dataclass(frozen=True)
class VerificationResult:

    requirements: list[Requirement]
    blocked_candidates: int
    warnings: list[str]


class EvidenceVerificationEngine:

    def __init__(
        self,
        semantic_verifier: SemanticVerifier | None = None,
    ):

        self.semantic_verifier = (
            semantic_verifier
            if semantic_verifier is not None
            else SemanticVerifier()
        )

    async def verify(
        self,
        original_request: str,
        candidates: list[ExtractionCandidate],
    ) -> VerificationResult:

        checked = []
        requirements = []
        warnings = []

        blocked_count = 0
        seen = set()

        for index, candidate in enumerate(
            candidates,
            start=1,
        ):

            candidate_id = f"req-{index:03d}"

            evidence = locate_evidence(
                original_request,
                candidate.evidence_quote,
            )

            if evidence is None:

                blocked_count += 1

                warnings.append(
                    f"{candidate_id}: quotation was absent "
                    "or could not be uniquely located."
                )

                continue

            duplicate_key = (
                candidate.statement.strip().casefold(),
                candidate.kind,
                evidence.start_offset,
                evidence.end_offset,
            )

            if duplicate_key in seen:

                blocked_count += 1

                warnings.append(
                    f"{candidate_id}: duplicate candidate."
                )

                continue

            seen.add(duplicate_key)

            guards = evaluate_guards(
                candidate,
                evidence,
            )

            if guards.blocked:

                blocked_count += 1

                warnings.append(
                    f"{candidate_id}: "
                    + " ".join(guards.reasons)
                )

                continue

            checked.append(
                CheckedCandidate(
                    candidate_id=candidate_id,
                    candidate=candidate,
                    evidence=evidence,
                    guards=guards,
                )
            )

        review_payload = [
            {
                "candidate_id": item.candidate_id,
                "statement": item.candidate.statement,
                "category": item.candidate.category,
                "kind": item.candidate.kind,
                "modality": item.candidate.modality,
                "evidence": item.evidence.quote,
                "context": item.evidence.context,
            }
            for item in checked
        ]

        review_map = {}

        if review_payload:

            try:

                semantic_result = (
                    await self.semantic_verifier.review(
                        original_request,
                        review_payload,
                    )
                )

                counts = Counter(
                    review.candidate_id
                    for review in semantic_result.reviews
                )

                review_map = {
                    review.candidate_id: review
                    for review in semantic_result.reviews
                    if counts[review.candidate_id] == 1
                }

            except ProviderError:

                warnings.append(
                    "Semantic verification was unavailable. "
                    "Unverified candidates require human review."
                )

        for item in checked:

            candidate = item.candidate
            evidence = item.evidence
            guards = item.guards

            review = review_map.get(
                item.candidate_id
            )

            if (
                review is not None
                and review.verdict == "unsupported"
            ):

                blocked_count += 1

                warnings.append(
                    f"{item.candidate_id}: "
                    "semantic verification rejected the claim."
                )

                continue

            confirmed = (
                not guards.needs_review
                and review is not None
                and review.verdict == "supported"
            )

            reasons = list(guards.reasons)

            if review is not None:

                reasons.append(review.reason)

            else:

                reasons.append(
                    "Semantic support could not be established."
                )

            status = (
                "confirmed"
                if confirmed
                else "unclear"
            )

            verification_status = (
                "verified"
                if confirmed
                else "needs_review"
            )

            priority = (
                "high"
                if (
                    status == "unclear"
                    and candidate.category in {
                        "deliverable",
                        "feature",
                        "timeline",
                        "budget",
                        "constraint",
                        "acceptance_criteria",
                    }
                )
                else "medium"
            )

            requirements.append(
                Requirement(
                    id=item.candidate_id,
                    statement=candidate.statement,
                    category=candidate.category,
                    status=status,
                    kind=candidate.kind,
                    evidence=evidence.quote,
                    start_offset=evidence.start_offset,
                    end_offset=evidence.end_offset,
                    reason=" ".join(reasons),
                    priority=priority,
                    verification_status=(
                        verification_status
                    ),
                )
            )

        return VerificationResult(
            requirements=requirements,
            blocked_candidates=blocked_count,
            warnings=warnings,
        )
