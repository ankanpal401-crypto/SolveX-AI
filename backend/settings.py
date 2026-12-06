
import os
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "development-secret")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "development-jwt-secret")

    MONGO_URI = os.getenv("MONGO_URI")
    MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "SolveXAI")

    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

    # OpenAI Realtime API
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
