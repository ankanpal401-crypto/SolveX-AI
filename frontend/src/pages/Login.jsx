
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  BrainCircuit,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Code2,
  Zap,
  Rocket,
  LoaderCircle,
} from "lucide-react";

import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./Login.css";

// Live SolveX AI backend URL
const API_URL = "https://solvex-ai-back.onrender.com/api";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(`${API_URL}/login`, {
        email: formData.email.trim(),
        password: formData.password,
      },
      {
        headers: {
            "Content-Type": "application/json"
        }
    }
    );

      if (response.data.success) {
        login(response.data.user, response.data.token);

        setSuccess("Login successful!");

        setTimeout(() => {
          navigate("/chat", { replace: true });
        }, 500);
      } else {
        setError(
          response.data.message || "Unable to sign in."
        );
      }

    } catch (err) {
  console.error("LOGIN ERROR:", err);
  console.error("SERVER RESPONSE:", err.response?.data);
  console.error("STATUS CODE:", err.response?.status);

  setError(
    err.response?.data?.message ||
    err.message ||
    "Unable to connect to the server."
  );
} 
    finally {
      setLoading(false);
    }
  };

  return (
    <div className="solvex-login-page">

      <div className="login-grid-background" />
      <div className="login-glow login-glow-purple" />
      <div className="login-glow login-glow-blue" />

      {/* Header */}
      <header className="solvex-login-header">

        <Link to="/login" className="solvex-brand">

          <span className="solvex-brand-icon">
            <BrainCircuit size={29} />
          </span>

          <span className="solvex-brand-name">
            SolveX <strong>AI</strong>
          </span>

        </Link>

        <div className="solvex-header-action">
          <span>New to SolveX AI?</span>

          <Link to="/register" className="create-account-link">
            Create Account <ArrowRight size={16} />
          </Link>
        </div>

      </header>

      {/* Main content */}
      <main className="solvex-login-main">

        {/* Left: AI introduction */}
        <section className="login-hero-section">

          <div className="hero-status">
            <span className="status-dot" />
            YOUR PERSONAL AI ASSISTANT
          </div>

          <div className="ai-visual">

            <div className="ai-orbit ai-orbit-one" />
            <div className="ai-orbit ai-orbit-two" />
            <div className="ai-orbit ai-orbit-three" />

            <div className="ai-orbit-dot orbit-dot-one" />
            <div className="ai-orbit-dot orbit-dot-two" />
            <div className="ai-orbit-dot orbit-dot-three" />

            <div className="ai-core">
              <div className="ai-core-inner">
                <BrainCircuit size={76} strokeWidth={1.4} />
              </div>
            </div>

            <div className="floating-ai-icon floating-icon-one">
              <Code2 size={24} />
            </div>

            <div className="floating-ai-icon floating-icon-two">
              <Sparkles size={22} />
            </div>

            <div className="floating-ai-icon floating-icon-three">
              <Zap size={22} />
            </div>

          </div>

          <div className="login-hero-copy">

            <span className="hero-small-title">
              THINK BEYOND LIMITS
            </span>

            <h1>
              Your ideas deserve
              <span> intelligent solutions.</span>
            </h1>

            <p>
              Think smarter. Solve faster. Experience a better way
              to learn, code, and solve problems with AI.
            </p>

          </div>

          <div className="login-feature-list">

            <div className="login-feature">
              <span className="feature-icon purple-feature">
                <Zap size={21} />
              </span>

              <div>
                <strong>AI Assistance</strong>
                <span>Smart answers, made simple</span>
              </div>
            </div>

            <div className="login-feature">
              <span className="feature-icon blue-feature">
                <Code2 size={21} />
              </span>

              <div>
                <strong>Code & Learn</strong>
                <span>Understand problems easily</span>
              </div>
            </div>

            <div className="login-feature">
              <span className="feature-icon cyan-feature">
                <Rocket size={21} />
              </span>

              <div>
                <strong>Work Smarter</strong>
                <span>Make every idea count</span>
              </div>
            </div>

          </div>

          <div className="login-hero-footer">
            <span className="footer-heart">♥</span>
            Built with care by Ankan Pal
          </div>

        </section>

        {/* Right: Login form */}
        <section className="login-form-section">

          <div className="login-glass-card">

            <div className="login-card-brand">

              <span className="login-card-brand-icon">
                <BrainCircuit size={31} />
              </span>

              <span>
                SolveX <strong>AI</strong>
              </span>

            </div>

            <div className="login-card-heading">

              <span className="login-welcome-label">
                <Sparkles size={14} />
                WELCOME BACK
              </span>

              <h2>Welcome Back!</h2>

              <p>
                Sign in to continue your AI journey.
              </p>

            </div>

            <form
              onSubmit={handleSubmit}
              className="solvex-login-form"
            >

              {/* Email */}
              <div className="solvex-login-field">

                <label htmlFor="login-email">
                  Email address
                </label>

                <div className="solvex-login-input">

                  <Mail size={19} />

                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />

                </div>

              </div>

              {/* Password */}
              <div className="solvex-login-field">

                <label htmlFor="login-password">
                  Password
                </label>

                <div className="solvex-login-input">

                  <Lock size={19} />

                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="solvex-password-toggle"
                    onClick={() =>
                      setShowPassword((value) => !value)
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>

                </div>

              </div>

              {/* Error message */}
              {error && (
                <div className="solvex-login-message login-error">
                  {error}
                </div>
              )}

              {/* Success message */}
              {success && (
                <div className="solvex-login-message login-success">
                  <CheckCircle2 size={17} />
                  {success}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                className="solvex-login-submit"
                disabled={loading}
              >

                {loading ? (
                  <>
                    <LoaderCircle
                      className="login-spinner"
                      size={20}
                    />
                    Signing in...
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight size={20} />
                  </>
                )}

              </button>

            </form>

            <div className="login-card-divider">
              <span />
              <small>YOUR AI JOURNEY STARTS HERE</small>
              <span />
            </div>

            <div className="login-create-account">
              <span>Don't have an account?</span>

              <Link to="/register">
                Create Account <ArrowRight size={15} />
              </Link>
            </div>

            <div className="login-security">
              <Lock size={14} />
              Your account information is protected.
            </div>

          </div>

          <p className="login-below-card">
            SolveX AI · Created By Ankan Pal.
          </p>

        </section>

      </main>

    </div>
  );
}

export default Login;
