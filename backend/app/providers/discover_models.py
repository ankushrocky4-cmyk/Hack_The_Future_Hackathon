
import httpx

from app.core.config import get_settings


def discover_gemini_models():

    settings = get_settings()
    api_key = settings.gemini_api_key.get_secret_value()

    print("\n=== GEMINI AVAILABLE MODELS ===")

    if not api_key:
        print("Gemini API key is not configured.")
        return

    try:
        url = (
            "https://generativelanguage.googleapis.com"
            "/v1beta/models"
        )

        params = {"pageSize": 100}

        with httpx.Client(timeout=20) as client:

            while True:

                response = client.get(
                    url,
                    headers={
                        "x-goog-api-key": api_key,
                    },
                    params=params,
                )

                if response.status_code != 200:
                    print(
                        "Gemini HTTP status:",
                        response.status_code,
                    )
                    return

                payload = response.json()

                for model in payload.get("models", []):

                    methods = model.get(
                        "supportedGenerationMethods",
                        [],
                    )

                    if "generateContent" in methods:
                        print(model["name"])

                token = payload.get("nextPageToken")

                if not token:
                    break

                params["pageToken"] = token

    except httpx.RequestError:
        print("Gemini connection failed.")


def discover_groq_models():

    settings = get_settings()
    api_key = settings.groq_api_key.get_secret_value()

    print("\n=== GROQ AVAILABLE MODELS ===")

    if not api_key:
        print("Groq API key is not configured.")
        return

    try:
        response = httpx.get(
            "https://api.groq.com/openai/v1/models",
            headers={
                "Authorization": f"Bearer {api_key}",
            },
            timeout=20,
        )

        if response.status_code != 200:
            print(
                "Groq HTTP status:",
                response.status_code,
            )
            return

        for model in response.json().get("data", []):
            print(model["id"])

    except httpx.RequestError:
        print("Groq connection failed.")


if __name__ == "__main__":

    discover_gemini_models()
    discover_groq_models()
