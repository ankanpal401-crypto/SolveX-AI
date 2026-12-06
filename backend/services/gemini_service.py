
from google import genai
from settings import Config
import traceback


def get_gemini_client():
    if not Config.GEMINI_API_KEY:
        raise ValueError("Gemini API key is missing.")

    return genai.Client(
        api_key=Config.GEMINI_API_KEY
    )


def generate_ai_response(user_message):
    try:
        if not user_message or not user_message.strip():
            return {
                "success": False,
                "message": "Please enter a question."
            }

        client = get_gemini_client()

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=user_message
        )

        if not response.text:
            raise ValueError("Gemini returned an empty response.")

        return {
            "success": True,
            "reply": response.text
        }

    except Exception as error:
        print("\n========== GEMINI ERROR ==========")
        print("Error type:", type(error).__name__)
        print("Error details:", str(error))
        traceback.print_exc()
        print("==================================\n")

        return {
            "success": False,
            "message": "Gemini request failed. Check backend terminal."
        }
