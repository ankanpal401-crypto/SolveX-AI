
import logging

import bcrypt
from flask import Blueprint, request, jsonify

from models.user_model import (
    create_user,
    find_user_by_email
)

from utils.jwt_helper import generate_token

from utils.validators import (
    validate_registration,
    validate_login
)


# Configure logging
logging.basicConfig(level=logging.INFO)

auth_bp = Blueprint("auth", __name__)


# ==========================================
# REGISTER
# ==========================================

@auth_bp.route("/register", methods=["POST"])
def register():

    data = request.get_json(silent=True) or {}

    name = data.get("name", "")
    email = data.get("email", "")
    password = data.get("password", "")

    # Check input types
    if not all(
        isinstance(value, str)
        for value in [name, email, password]
    ):
        return jsonify({
            "success": False,
            "message": "Invalid registration details."
        }), 400

    # Validate registration details
    error = validate_registration(
        name,
        email,
        password
    )

    if error:
        return jsonify({
            "success": False,
            "message": error
        }), 400

    try:

        # Normalize user information
        name = name.strip()
        email = email.strip().lower()

        # Hash password
        password_hash = bcrypt.hashpw(
            password.encode("utf-8"),
            bcrypt.gensalt()
        ).decode("utf-8")

        # Save user in MongoDB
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

        # Generate JWT token
        token = generate_token(str(user_id))

        logging.info("User registration successful")

        return jsonify({
            "success": True,
            "message": "Registration successful!",
            "token": token,
            "user": {
                "id": str(user_id),
                "name": name,
                "email": email
            }
        }), 201

    except Exception:
        logging.exception("REGISTRATION ERROR")

        return jsonify({
            "success": False,
            "message": "Registration failed. Please try again."
        }), 500


# ==========================================
# LOGIN
# ==========================================

@auth_bp.route("/login", methods=["POST"])
def login():

    data = request.get_json(silent=True) or {}

    email = data.get("email", "")
    password = data.get("password", "")

    # Check input types
    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({
            "success": False,
            "message": "Invalid login details."
        }), 400

    # Validate login details
    error = validate_login(
        email,
        password
    )

    if error:
        return jsonify({
            "success": False,
            "message": error
        }), 400

    try:

        # Normalize email
        email = email.strip().lower()

        # Find user in MongoDB
        user = find_user_by_email(email)

        if not user:
            return jsonify({
                "success": False,
                "message": "Invalid email or password."
            }), 401

        # Check password
        password_matches = bcrypt.checkpw(
            password.encode("utf-8"),
            user["password_hash"].encode("utf-8")
        )

        if not password_matches:
            return jsonify({
                "success": False,
                "message": "Invalid email or password."
            }), 401

        # Generate token
        user_id = str(user["_id"])

        token = generate_token(user_id)

        logging.info("User login successful")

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
        logging.exception("LOGIN ERROR")

        return jsonify({
            "success": False,
            "message": "Login failed. Please try again."
        }), 500
