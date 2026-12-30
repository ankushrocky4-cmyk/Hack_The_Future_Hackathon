
import re
from dataclasses import dataclass

from app.schemas.extraction import (
    ExtractionCandidate,
)

from app.verification.evidence import (
    EvidenceMatch,
)


VAGUE_PATTERN = re.compile(
    r"\b("
    r"modern|simple|clean|quickly|asap|soon|"
    r"fast|affordable|professional|premium|"
    r"user-friendly|reasonable|few|some|"
    r"several|scalable|high-quality|roughly|"
    r"approximately"
    r")\b",
    re.IGNORECASE,
)


OPTIONAL_PATTERN = re.compile(
    r"\b("
    r"maybe|might|may|possibly|perhaps|"
    r"optional|if possible|if needed|"
    r"depending on|ideally|could"
    r")\b",
    re.IGNORECASE,
)


NEGATION_PATTERN = re.compile(
    r"\b("
    r"no|not|never|without|exclude|excluded|"
    r"excluding|skip|mustn't|don't|doesn't|"
    r"cannot|can't"
    r")\b",
    re.IGNORECASE,
)


NUMBER_PATTERN = re.compile(
    r"(?<!\w)\d+(?:[.,]\d+)*(?!\w)"
)


CURRENCY_PATTERN = re.compile(
    r"(?:[$₹€£]\s*\d+(?:[.,]\d+)*)"
    r"|(?:\d+(?:[.,]\d+)*\s*(?:USD|INR|EUR|GBP))",
    re.IGNORECASE,
)


@dataclass(frozen=True)
class GuardResult:

    blocked: bool
    needs_review: bool
    reasons: tuple[str, ...]


def numeric_tokens(text: str) -> set[str]:

    return {
        value.replace(",", "")
        for value in NUMBER_PATTERN.findall(text)
    }


def currency_tokens(text: str) -> set[str]:

    return {
        re.sub(r"\s+|,", "", value).upper()
        for value in CURRENCY_PATTERN.findall(text)
    }


def evaluate_guards(
    candidate: ExtractionCandidate,
    evidence: EvidenceMatch,
) -> GuardResult:

    reasons = []
    needs_review = False

    statement_numbers = numeric_tokens(
        candidate.statement
    )

    source_numbers = numeric_tokens(
        evidence.quote
    )

    if not statement_numbers.issubset(source_numbers):

        return GuardResult(
            blocked=True,
            needs_review=True,
            reasons=(
                "Statement contains an unsupported numerical value.",
            ),
        )

    if not currency_tokens(
        candidate.statement
    ).issubset(
        currency_tokens(evidence.quote)
    ):

        return GuardResult(
            blocked=True,
            needs_review=True,
            reasons=(
                "Statement contains unsupported currency information.",
            ),
        )

    if candidate.proposed_status == "unclear":

        needs_review = True
        reasons.append(
            "Extractor identified unresolved information."
        )

    if candidate.modality != "explicit":

        needs_review = True
        reasons.append(
            f"Non-explicit modality: {candidate.modality}."
        )

    ambiguity_text = candidate.statement

    if candidate.category in {
    "design",
    "timeline",
    "budget",
        }:
       ambiguity_text += " " + evidence.quote

    vague_terms = VAGUE_PATTERN.findall(
    ambiguity_text
)

    if vague_terms:

        needs_review = True

        reasons.append(
            "Vague language: "
            + ", ".join(
                sorted({
                    value.lower()
                    for value in vague_terms
                })
            )
            + "."
        )

    if OPTIONAL_PATTERN.search(
        candidate.statement
        + " "
        + evidence.quote
    ):

        needs_review = True

        reasons.append(
            "Optional or conditional language requires clarification."
        )

    context_is_negative = bool(
        NEGATION_PATTERN.search(evidence.context)
    )

    statement_is_negative = bool(
        NEGATION_PATTERN.search(candidate.statement)
    )

    quote_is_negative = bool(
        NEGATION_PATTERN.search(evidence.quote)
    )

    if (
        context_is_negative
        and not statement_is_negative
        and candidate.kind == "requirement"
    ):

        needs_review = True

        reasons.append(
            "Potential negation in the surrounding source context."
        )

    if (
        candidate.kind == "exclusion"
        and not quote_is_negative
    ):

        needs_review = True

        reasons.append(
            "The quotation does not clearly establish an exclusion."
        )

    return GuardResult(
        blocked=False,
        needs_review=needs_review,
        reasons=tuple(reasons),
    )
