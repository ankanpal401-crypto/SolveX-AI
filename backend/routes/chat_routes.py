
from flask import Blueprint, request, jsonify

from services.gemini_service import generate_ai_response
from middleware.auth_middleware import token_required

chat_bp = Blueprint("chat", __name__)


@chat_bp.route("/chat", methods=["POST"])
@token_required
def chat():
    data = request.get_json(silent=True) or {}

    message = data.get("message", "")

    if not isinstance(message, str) or not message.strip():
        return jsonify({
            "success": False,
            "message": "Please enter a question."
        }), 400

    result = generate_ai_response(message.strip())

    if not result["success"]:
        return jsonify(result), 500

    return jsonify(result), 200
