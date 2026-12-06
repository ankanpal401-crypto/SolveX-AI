
import { useState } from "react";
import {
  FileText,
  Upload,
  Send,
  LoaderCircle,
  X,
  File,
  Sparkles,
  Bot,
  User
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import "./DocumentAssistant.css";

const API_URL = "http://127.0.0.1:5000/api";

export default function DocumentAssistant() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [selectedFile, setSelectedFile] = useState(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setAnswer("");

    if (!file) return;

    const allowedExtensions = [".pdf", ".docx", ".txt"];
    const extension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setError("Please select a PDF, DOCX or TXT file.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const handleAnalyze = async (event) => {
    event.preventDefault();

    setError("");
    setAnswer("");

    if (!token) {
      setError("Please log in before uploading a document.");
      return;
    }

    if (!selectedFile) {
      setError("Please select a document first.");
      return;
    }

    if (!question.trim()) {
      setError("Please enter a question about your document.");
      return;
    }

    const formData = new FormData();

    formData.append("file", selectedFile);
    formData.append("question", question.trim());

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/documents/analyze`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Document analysis failed."
        );
      }

      setAnswer(data.reply);
    } catch (err) {
      setError(
        err.message || "Unable to connect to SolveX AI."
      );
    } finally {
      setLoading(false);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setAnswer("");
    setError("");

    const input = document.getElementById("document-upload");

    if (input) input.value = "";
  };

  return (
    <div className="document-page">
      <div className="document-container">
        <button
  type="button"
  className="document-back-button"
  onClick={() => navigate("/chat")}
>
  <ArrowLeft size={18} />
  Back to AI Assistant
</button>

        <div className="document-heading">
          <div className="document-heading-icon">
            <Sparkles size={25} />
          </div>

          <div>
            <span className="document-eyebrow">
              SOLVEX AI WORKSPACE
            </span>

            <h1>Document Assistant</h1>

            <p>
              Upload a document and let AI help you understand it.
            </p>
          </div>
        </div>

        <div className="document-card">

          <div className="document-section-title">
            <FileText size={20} />

            <h2>Upload your document</h2>
          </div>

          <label
            htmlFor="document-upload"
            className="document-dropzone"
          >
            <div className="document-upload-icon">
              <Upload size={30} />
            </div>

            <h3>Choose a document</h3>

            <p>
              Click here to browse files from your device.
            </p>

            <span>
              PDF, DOCX and TXT · Maximum 10 MB
            </span>

            <input
              id="document-upload"
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={handleFileChange}
              hidden
            />
          </label>

          {selectedFile && (
            <div className="selected-document">
              <div className="selected-document-icon">
                <File size={22} />
              </div>

              <div className="selected-document-info">
                <strong>{selectedFile.name}</strong>

                <span>
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </span>
              </div>

              <button
                type="button"
                className="remove-document"
                onClick={removeFile}
                disabled={loading}
                aria-label="Remove document"
              >
                <X size={19} />
              </button>
            </div>
          )}

          <form onSubmit={handleAnalyze}>

            <label
              htmlFor="document-question"
              className="document-question-label"
            >
              What would you like to know?
            </label>

            <textarea
              id="document-question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Example: Summarize this document in simple language..."
              rows={4}
              disabled={loading}
            />

            {error && (
              <div className="document-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="document-analyze-button"
              disabled={loading || !selectedFile}
            >
              {loading ? (
                <>
                  <LoaderCircle className="document-spinner" size={19} />
                  Analyzing document...
                </>
              ) : (
                <>
                  <Send size={18} />
                  Analyze with Gemini
                </>
              )}
            </button>

          </form>
        </div>

        {answer && (
          <div className="document-answer-card">

            <div className="document-answer-heading">
              <Bot size={22} />

              <div>
                <h2>SolveX AI Response</h2>
                <span>Generated using Gemini</span>
              </div>
            </div>

            <div className="document-answer-content">
              <div className="document-answer-label">
                <User size={17} />
                Your question
              </div>

              <p>{question}</p>

              <div className="document-answer-label">
                <Sparkles size={17} />
                AI explanation
              </div>

              <div className="document-answer-text">
                {answer}
              </div>
            </div>

          </div>
        )}

        <div className="document-privacy-note">
          <FileText size={16} />
          Your document is processed for this request and is not
          intentionally saved by this upload route.
        </div>

      </div>
    </div>
  );
}
