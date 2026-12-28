from app.providers.groq import build_strict_schema
from app.schemas.extraction import ExtractionBatch


def test_strict_root_schema():

    schema = build_strict_schema(ExtractionBatch)

    assert schema["type"] == "object"
    assert schema["additionalProperties"] is False

    assert set(schema["required"]) == {
        "project_type",
        "candidates",
    }


def test_strict_nested_schema():

    schema = build_strict_schema(ExtractionBatch)

    candidate = (
        schema["properties"]["candidates"]["items"]
    )

    assert candidate["type"] == "object"

    assert candidate["additionalProperties"] is False

    assert set(candidate["required"]) == set(
        candidate["properties"]
    )

    assert "evidence_quote" in candidate["properties"]


def test_schema_preserves_status_enum():

    schema = build_strict_schema(ExtractionBatch)

    candidate = (
        schema["properties"]["candidates"]["items"]
    )

    statuses = (
        candidate["properties"]["proposed_status"]["enum"]
    )

    assert set(statuses) == {
        "confirmed",
        "unclear",
    }