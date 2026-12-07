
from flask import Flask, jsonify
from flask_cors import CORS

from settings import Config
from config.database import check_database_connection
from routes.chat_routes import chat_bp
from routes.auth_routes import auth_bp
from routes.voice_routes import voice_bp
from routes.upload_routes import upload_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": [
                    "http://localhost:5173",
                    "http://localhost:5174",
                    "http://localhost:5175",
                    "https://solvex-ai-frontend.onrender.com"
                ],
                "methods": [
                    "GET",
                    "POST",
                    "PUT",
                    "DELETE",
                    "OPTIONS"
                ],
                "allow_headers": [
                    "Content-Type",
                    "Authorization"
                ]
            }
        }
    )

    app.register_blueprint(chat_bp, url_prefix="/api")
    app.register_blueprint(auth_bp, url_prefix="/api")
    app.register_blueprint(voice_bp, url_prefix="/api")
    app.register_blueprint(upload_bp, url_prefix="/api")

    @app.route("/")
    def home():
        return jsonify({
            "success": True,
            "message": "Welcome to SolveX AI Backend!"
        })

    @app.route("/api/health")
    def health():
        return jsonify({
            "success": True,
            "message": "SolveX AI API is running",
            "database_configured": bool(Config.MONGO_URI),
            "database_connected": check_database_connection(),
            "gemini_configured": bool(Config.GEMINI_API_KEY)
        })

    return app


app = create_app()


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
    )
