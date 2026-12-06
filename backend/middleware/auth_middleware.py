
from functools import wraps
from flask import request, jsonify

from utils.jwt_helper import verify_token


def token_required(func):
    @wraps(func)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")

        if not auth_header.startswith("Bearer "):
            return jsonify({
                "success": False,
                "message": "Authentication token is required."
            }), 401

        token = auth_header.split(" ", 1)[1].strip()

        if not token:
            return jsonify({
                "success": False,
                "message": "Authentication token is missing."
            }), 401

        payload = verify_token(token)

        if not payload:
            return jsonify({
                "success": False,
                "message": "Invalid or expired token. Please log in again."
            }), 401

        request.user_id = payload.get("user_id")

        if not request.user_id:
            return jsonify({
                "success": False,
                "message": "Invalid authentication token."
            }), 401

        return func(*args, **kwargs)

    return decorated
