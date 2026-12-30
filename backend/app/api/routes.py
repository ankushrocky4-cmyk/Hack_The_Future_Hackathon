
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from app.providers.base import (
    ProviderError,
)

from app.schemas.analysis import (
    AnalyzeRequest,
    AnalysisResponse,
)

from app.services.analysis_service import (
    AnalysisService,
    get_analysis_service,
)


router = APIRouter(
    prefix="/api/v1",
    tags=["Analysis"],
)


@router.post(
    "/analyze",
    response_model=AnalysisResponse,
)
async def analyze(
    request: AnalyzeRequest,
    service: AnalysisService = Depends(
        get_analysis_service
    ),
):

    try:

        return await service.analyze(
            request
        )

    except ProviderError:

        raise HTTPException(
            status_code=503,
            detail=(
                "The AI analysis service is temporarily "
                "unavailable. Please try again later."
            ),
        ) from None
