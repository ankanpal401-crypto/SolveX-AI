
from datetime import datetime, timezone

from pymongo.errors import DuplicateKeyError

from config.database import get_database


def get_users_collection():
    collection = get_database()["users"]

    # Each email address must be unique.
    collection.create_index("email", unique=True)

    return collection


def find_user_by_email(email):
    collection = get_users_collection()

    return collection.find_one({
        "email": email.lower().strip()
    })


def create_user(name, email, password_hash):
    collection = get_users_collection()

    user = {
        "name": name.strip(),
        "email": email.lower().strip(),
        "password_hash": password_hash,
        "created_at": datetime.now(timezone.utc)
    }

    try:
        result = collection.insert_one(user)
        return str(result.inserted_id)

    except DuplicateKeyError:
        return None
