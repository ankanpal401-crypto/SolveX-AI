
import { useState, useRef, useEffect } from "react";

import {
  Mic,
  PhoneOff,
  LoaderCircle,
  Volume2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "./VoiceChat.css";

// Live SolveX AI backend URL
const API_URL = "https://solvex-ai-back.onrender.com/api";

export default function VoiceChat({ onClose }) {
  const { token } = useAuth();

  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState("");

  const recognitionRef = useRef(null);

  const startVoice = () => {
    setError("");
    setTranscript("");
    setReply("");

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Speech recognition is not supported. Please use Google Chrome."
      );
      return;
    }

    if (!token) {
      setError("Please log in again to use voice chat.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognitionRef.current = recognition;

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setStatus("listening");
    };

    recognition.onresult = async (event) => {
      const spokenText =
        event.results[0][0].transcript.trim();

      setTranscript(spokenText);

      recognition.stop();

      await sendToGemini(spokenText);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);

      setError(
        event.error === "not-allowed"
          ? "Microphone permission was denied."
          : "Could not recognize your voice. Please try again."
      );

      setStatus("idle");
    };

    recognition.onend = () => {
      recognitionRef.current = null;
    };

    try {
      recognition.start();
    } catch (err) {
      console.error(err);
      setError("Unable to start the microphone.");
      setStatus("idle");
    }
  };

  const sendToGemini = async (message) => {
    try {
      setStatus("thinking");
      setError("");

      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          message: message,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Gemini could not generate a response."
        );
      }

      setReply(data.reply);

      speakResponse(data.reply);

    } catch (err) {
      console.error("Gemini voice chat error:", err);

      setError(
        err.message || "Unable to get an AI response."
      );

      setStatus("idle");
    }
  };

  const speakResponse = (text) => {
    if (!("speechSynthesis" in window)) {
      setError("Text-to-speech is not supported in this browser.");
      setStatus("idle");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang = "en-IN";
    utterance.rate = 1;
    utterance.pitch = 1;

    utterance.onstart = () => {
      setStatus("speaking");
    };

    utterance.onend = () => {
      setStatus("idle");
    };

    utterance.onerror = () => {
      setStatus("idle");
    };

    window.speechSynthesis.speak(utterance);
  };

  const stopVoice = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setStatus("idle");
  };

  const closeVoice = () => {
    stopVoice();

    if (onClose) {
      onClose();
    }
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <div className="voice-overlay">
      <div className="voice-panel">

        <button
          type="button"
          className="voice-close"
          onClick={closeVoice}
          aria-label="Close voice chat"
        >
          ×
        </button>

        <div className="voice-orb">
          {status === "listening" ? (
            <Mic size={34} />
          ) : status === "thinking" ? (
            <LoaderCircle
              className="voice-spin"
              size={34}
            />
          ) : status === "speaking" ? (
            <Volume2 size={34} />
          ) : (
            <Mic size={34} />
          )}
        </div>

        <h2>SolveX Voice</h2>

        <p className="voice-description">
          Talk naturally with your Gemini AI assistant.
        </p>

        <p className="voice-status">
          {status === "idle" && "Ready to talk"}
          {status === "listening" && "Listening... Speak now"}
          {status === "thinking" && "Gemini is thinking..."}
          {status === "speaking" && "SolveX AI is speaking..."}
        </p>

        {transcript && (
          <div className="voice-description">
            <strong>You said:</strong>
            <p>{transcript}</p>
          </div>
        )}

        {reply && (
          <div className="voice-description">
            <strong>SolveX AI:</strong>
            <p>{reply}</p>
          </div>
        )}

        {error && (
          <p className="voice-error">
            {error}
          </p>
        )}

        {status === "listening" ||
        status === "thinking" ||
        status === "speaking" ? (
          <button
            type="button"
            className="voice-button end"
            onClick={stopVoice}
          >
            <PhoneOff size={19} />
            Stop conversation
          </button>
        ) : (
          <button
            type="button"
            className="voice-button"
            onClick={startVoice}
          >
            <Mic size={19} />
            Start speaking
          </button>
        )}

        <p className="voice-note">
          Allow microphone permission when your browser asks.
        </p>

      </div>
    </div>
  );
}
