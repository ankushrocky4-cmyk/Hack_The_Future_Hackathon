
import asyncio
import json

from app.intelligence.extractor import (
    RequirementExtractor,
)

from app.providers.base import ProviderError

from app.schemas.analysis import AnalyzeRequest

from app.verification.engine import (
    EvidenceVerificationEngine,
)


async def main():

    text = (
        "Need a modern website for my bakery quickly. "
        "It should show our menu and include a contact form. "
        "I will provide photos. "
        "Maybe online ordering later. "
        "No online payments in this phase."
    )

    extractor = RequirementExtractor()

    verifier = EvidenceVerificationEngine()

    try:

        extraction = await extractor.extract(
            AnalyzeRequest(request_text=text)
        )

        verification = await verifier.verify(
            text,
            extraction.batch.candidates,
        )

        print("\n=== ORIGINAL REQUEST ===")
        print(text)

        print("\n=== EXTRACTION PROVIDER ===")
        print(extraction.provider)
        print(extraction.model)

        print("\n=== VERIFIED REQUIREMENTS ===")

        for requirement in verification.requirements:

            print(
                json.dumps(
                    requirement.model_dump(),
                    indent=2,
                    ensure_ascii=False,
                )
            )

        confirmed = sum(
            r.status == "confirmed"
            for r in verification.requirements
        )

        unclear = sum(
            r.status == "unclear"
            for r in verification.requirements
        )

        print("\n=== VERIFICATION SUMMARY ===")

        print("Confirmed:", confirmed)
        print("Unclear:", unclear)
        print(
            "Blocked:",
            verification.blocked_candidates,
        )

        print("\n=== WARNINGS ===")

        for warning in verification.warnings:
            print(warning)

    except ProviderError as exc:

        print("Analysis failed:", str(exc))


if __name__ == "__main__":
    asyncio.run(main())
