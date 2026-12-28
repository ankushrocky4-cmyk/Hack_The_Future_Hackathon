from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_blank_analysis_request():
    response = client.post(
        "/api/v1/analyze",
        json={"request_text": "   "},
    )

    assert response.status_code == 422


def test_analysis_endpoint_placeholder():
    response = client.post(
        "/api/v1/analyze",
        json={
            "request_text": "Build a modern website"
        },
    )

    assert response.status_code == 501