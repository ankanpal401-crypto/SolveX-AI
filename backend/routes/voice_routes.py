
import requests

from flask import Blueprint, jsonify, current_app
from middleware.auth_middleware import token_required

voice_bp = Blueprint("voice", __name__)


@voice_bp.route("/voice/session", methods=["POST"])
@token_required
def create_voice_session():

    api_key = current_app.config.get("OPENAI_API_KEY")

    print(
        "VOICE ROUTE - OpenAI key loaded:",
        bool(api_key)
    )

    if not api_key:
        return jsonify({
            "success": False,
            "message": "OpenAI API key is not configured."
        }), 500

    payload = {
        "expires_after": {
            "anchor": "created_at",
            "seconds": 600
        },
        "session": {
            "type": "realtime",
            "model": "gpt-realtime-2.1",
            "instructions": (
                "You are SolveX AI, a helpful voice assistant. "
                "Speak clearly and explain programming "
                "and technology in beginner-friendly language."
            ),
            "audio": {
                "input": {
                    "turn_detection": {
                        "type": "server_vad"
                    }
                },
                "output": {
                    "voice": "alloy"
                }
            }
        }
    }

    try:

        response = requests.post(
            "https://api.openai.com/v1/realtime/client_secrets",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            },
            json=payload,
            timeout=30
        )

        if not response.ok:

            print(
                "OpenAI HTTP status:",
                response.status_code
            )

            print(
                "OpenAI error:",
                response.text
            )

            return jsonify({
                "success": False,
                "message": "OpenAI could not create a voice session.",
                "status": response.status_code
            }), 502

        result = response.json()

        client_secret = result.get("value")

        if not client_secret:
            print("OpenAI response did not contain a client secret.")

            return jsonify({
                "success": False,
                "message": "OpenAI did not return a client secret."
            }), 502

        return jsonify({
            "success": True,
            "client_secret": client_secret,
            "expires_at": result.get("expires_at")
        }), 200

    except requests.RequestException as error:

        print("Voice service connection error:", str(error))

        return jsonify({
            "success": False,
            "message": "Voice service connection failed."
        }), 502
