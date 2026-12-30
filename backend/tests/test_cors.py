
from fastapi.testclient import TestClient

from app.main import app, get_allowed_origins


client = TestClient(app)


def test_localhost_origin_is_allowed():
    assert "http://localhost:3000" in get_allowed_origins()


def test_configurable_production_origins(monkeypatch):
    monkeypatch.setenv(
        "BRIEFREADY_CORS_ORIGINS",
        "https://briefready.example.com"
    )

    origins = get_allowed_origins()

    assert "https://briefready.example.com" in origins
    assert "http://localhost:3000" in origins


def test_cors_preflight():
    response = client.options(
        "/api/v1/analyze",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "Content-Type",
        },
    )

    assert response.status_code == 200

    assert response.headers[
        "access-control-allow-origin"
    ] == "http://localhost:3000"


def test_unapproved_origin_is_rejected():
    response = client.options(
        "/api/v1/analyze",
        headers={
            "Origin": "https://unapproved.example.com",
            "Access-Control-Request-Method": "POST",
        },
    )

    assert response.status_code == 400

    assert (
        "access-control-allow-origin"
        not in response.headers
    )
