
import asyncio
import json

from app.intelligence.extractor import (
    RequirementExtractor,
)

from app.providers.base import ProviderError
from app.schemas.analysis import AnalyzeRequest


async def main():

    request_text = (
        "Need a modern website for my bakery quickly. "
        "It should show our menu and include a contact form. "
        "I will provide photos. "
        "Maybe online ordering later. "
        "No online payments in this phase."
    )

    request = AnalyzeRequest(
        request_text=request_text
    )

    extractor = RequirementExtractor()

    try:

        result = await extractor.extract(request)

        print("Provider:", result.provider)
        print("Model:", result.model)

        print(
            json.dumps(
                result.batch.model_dump(),
                indent=2,
                ensure_ascii=False,
            )
        )

        print(
            "\nNote: These are unverified candidates, "
            "not final confirmed requirements."
        )

    except ProviderError as exc:
        print("Extraction failed:", str(exc))


if __name__ == "__main__":
    asyncio.run(main())
