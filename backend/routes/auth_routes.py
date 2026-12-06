
from flask import Blueprint, request, jsonify
import bcrypt

from models.user_model import (
    create_user,
    find_user_by_email
)
from utils.jwt_helper import generate_token
from utils.validators import (
    validate_registration,
    validate_login
)

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"])
def register():

    data = request.get_json(silent=True) or {}

    name = data.get("name", "")
    email = data.get("email", "")
    password = data.get("password", "")

    if not all(isinstance(value, str) for value in [name, email, password]):
        return jsonify({
            "success": False,
            "message": "Invalid registration details."
        }), 400

    error = validate_registration(name, email, password)

    if error:
        return jsonify({
            "success": False,
            "message": error
        }), 400

    try:
        password_hash = bcrypt.hashpw(
            password.encode("utf-8"),
            bcrypt.gensalt()
        ).decode("utf-8")

        user_id = create_user(
            name,
            email,
            password_hash
        )

        if user_id is None:
            return jsonify({
                "success": False,
                "message": "An account with this email already exists."
            }), 409

        token = generate_token(user_id)

        return jsonify({
            "success": True,
            "message": "Registration successful!",
            "token": token,
            "user": {
                "id": user_id,
                "name": name.strip(),
                "email": email.lower().strip()
            }
        }), 201

    except Exception:
        return jsonify({
            "success": False,
            "message": "Registration failed. Please try again."
        }), 500


@auth_bp.route("/login", methods=["POST"])
def login():

    data = request.get_json(silent=True) or {}

    email = data.get("email", "")
    password = data.get("password", "")

    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({
            "success": False,
            "message": "Invalid login details."
        }), 400

    error = validate_login(email, password)

    if error:
        return jsonify({
            "success": False,
            "message": error
        }), 400

    try:
        user = find_user_by_email(email)

        if not user:
            return jsonify({
                "success": False,
                "message": "Invalid email or password."
            }), 401

        password_matches = bcrypt.checkpw(
            password.encode("utf-8"),
            user["password_hash"].encode("utf-8")
        )

        if not password_matches:
            return jsonify({
                "success": False,
                "message": "Invalid email or password."
            }), 401

        user_id = str(user["_id"])
        token = generate_token(user_id)

        return jsonify({
            "success": True,
            "message": "Login successful!",
            "token": token,
            "user": {
                "id": user_id,
                "name": user["name"],
                "email": user["email"]
            }
        }), 200

    except Exception:
        return jsonify({
            "success": False,
            "message": "Login failed. Please try again."
        }), 500
