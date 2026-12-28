from fastapi import APIRouter, HTTPException

from app.schemas.analysis import (
    AnalyzeRequest,
    AnalysisResponse,
)

router = APIRouter(
    prefix="/api/v1",
    tags=["Analysis"],
)


@router.post(
    "/analyze",
    response_model=AnalysisResponse,
)
async def analyze(request: AnalyzeRequest):
    raise HTTPException(
        status_code=501,
        detail="Analysis engine is under development.",
    )