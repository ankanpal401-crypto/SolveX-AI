
import re


def validate_registration(name, email, password):
    if not all([name, email, password]):
        return "All fields are required."

    if len(name.strip()) < 2:
        return "Name must contain at least 2 characters."

    if len(name.strip()) > 60:
        return "Name cannot exceed 60 characters."

    email_pattern = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"

    if not re.match(email_pattern, email.strip()):
        return "Please enter a valid email address."

    if len(password) < 8:
        return "Password must contain at least 8 characters."

    if len(password.encode("utf-8")) > 72:
        return "Password is too long."

    return None


def validate_login(email, password):
    if not email or not password:
        return "Email and password are required."

    email_pattern = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"

    if not re.match(email_pattern, email.strip()):
        return "Please enter a valid email address."

    return None
