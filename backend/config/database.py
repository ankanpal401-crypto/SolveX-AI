from settings import Config
from extensions import mongo_client


def get_database():
    if mongo_client is None:
        raise RuntimeError(
            "MongoDB is not configured. Please set MONGO_URI in .env"
        )

    return mongo_client[Config.MONGO_DB_NAME]


def check_database_connection():
    if mongo_client is None:
        return False

    try:
        mongo_client.admin.command("ping")
        return True
    except Exception:
        return False