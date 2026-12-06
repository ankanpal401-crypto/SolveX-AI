
import os

from flask import Blueprint, request, jsonify

from middleware.auth_middleware import token_required
from services.file_service import (
    extract_pdf_text,
    extract_docx_text,
    extract_txt_text
)
from services.gemini_service import generate_ai_response


upload_bp = Blueprint("upload", __name__)

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}
MAX_FILE_SIZE = 10 * 1024 * 1024


@upload_bp.route("/documents/analyze", methods=["POST"])
@token_required
def analyze_document():

    uploaded_file = request.files.get("file")
    question = request.form.get(
        "question",
        "Please summarize and explain this document."
    ).strip()

    if not uploaded_file:
        return jsonify({
            "success": False,
            "message": "Please select a document."
        }), 400

    if not question:
        return jsonify({
            "success": False,
            "message": "Please enter a question."
        }), 400

    filename = uploaded_file.filename or ""
    extension = os.path.splitext(filename)[1].lower()

    if extension not in ALLOWED_EXTENSIONS:
        return jsonify({
            "success": False,
            "message": "Only PDF, DOCX and TXT files are supported."
        }), 400

    file_bytes = uploaded_file.read(MAX_FILE_SIZE + 1)

    if not file_bytes:
        return jsonify({
            "success": False,
            "message": "The selected file is empty."
        }), 400

    if len(file_bytes) > MAX_FILE_SIZE:
        return jsonify({
            "success": False,
            "message": "File size must not exceed 10 MB."
        }), 413

    try:
        if extension == ".pdf":
            extracted_text = extract_pdf_text(file_bytes)

        elif extension == ".docx":
            extracted_text = extract_docx_text(file_bytes)

        else:
            extracted_text = extract_txt_text(file_bytes)

        if not extracted_text:
            return jsonify({
                "success": False,
                "message": "No readable text found in this document."
            }), 400

        # Limit document content sent to Gemini.
        extracted_text = extracted_text[:30000]

        prompt = f"""
You are SolveX AI, a helpful document assistant.

Answer the user's question using the document below.

If the answer is not present in the document,
clearly say that.

DOCUMENT:
{extracted_text}

USER QUESTION:
{question}
"""

        result = generate_ai_response(prompt)

        if not result.get("success"):
            return jsonify(result), 502

        return jsonify({
            "success": True,
            "filename": os.path.basename(filename),
            "reply": result["reply"]
        }), 200

    except ValueError as error:
        return jsonify({
            "success": False,
            "message": str(error)
        }), 400

    except Exception:
        return jsonify({
            "success": False,
            "message": "Document processing failed. Check the backend terminal."
        }), 500
