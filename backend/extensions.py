from pymongo import MongoClient
from settings import Config

mongo_client = None

if Config.MONGO_URI:
    mongo_client = MongoClient(
        Config.MONGO_URI,
        serverSelectionTimeoutMS=5000
    )