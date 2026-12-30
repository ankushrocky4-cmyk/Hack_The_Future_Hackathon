
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import router


app = FastAPI(
    title="BriefReady API",
    description="Evidence-grounded project requirement intelligence.",
    version="0.1.0",
)


def get_allowed_origins() -> list[str]:
    local_origins = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

    production_origins = [
        origin.strip().rstrip("/")
        for origin in os.getenv(
            "BRIEFREADY_CORS_ORIGINS", ""
        ).split(",")
        if origin.strip()
    ]

    return list(
        dict.fromkeys(
            local_origins + production_origins
        )
    )


app.add_middleware(
    CORSMiddleware,
    allow_origins=get_allowed_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


app.include_router(router)


@app.get("/")
def root():
    return {
        "application": "BriefReady",
        "team": "VibeCoders34",
        "version": "0.1.0",
        "status": "running",
    }


@app.get("/api/v1/health")
def health():
    return {
        "status": "healthy",
        "service": "briefready-backend",
        "version": "0.1.0",
    }
