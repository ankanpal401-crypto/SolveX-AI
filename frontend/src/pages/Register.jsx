
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BrainCircuit,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Zap,
} from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./Register.css";

const API_URL = "http://127.0.0.1:5000/api";

function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const { name, email, password, confirmPassword } = formData;

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError("Password must not exceed 72 bytes.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(`${API_URL}/register`, {
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (response.data.success) {
        login(response.data.user, response.data.token);
        setSuccess("Account created successfully!");

        setTimeout(() => {
          navigate("/chat", { replace: true });
        }, 700);
      } else {
        setError(response.data.message || "Registration failed.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    setError(
      "Google sign-in needs Google OAuth configuration in your backend. It is not connected yet."
    );
  };

  return (
    <div className="register-page">

      {/* Background effects */}
      <div className="register-grid"></div>
      <div className="register-glow register-glow-one"></div>
      <div className="register-glow register-glow-two"></div>
      <div className="register-glow register-glow-three"></div>

      {/* Navbar */}
      <header className="register-header">

        <Link to="/login" className="register-logo">
          <div className="register-logo-icon">
            <BrainCircuit size={25} />
          </div>

          <span>
            SolveX <strong>AI</strong>
          </span>
        </Link>

        <div className="register-header-right">
          <span>Already have an account?</span>
          <Link to="/login" className="register-signin-link">
            Sign in <ArrowRight size={15} />
          </Link>
        </div>

      </header>

      {/* Main content */}
      <main className="register-main">

        {/* Left introduction */}
        <section className="register-intro">

          <div className="register-intro-badge">
            <Sparkles size={15} />
            <span>INTELLIGENCE STARTS HERE</span>
          </div>

          <h1>
            Think smarter.
            <br />
            <span>Build beyond.</span>
          </h1>

          <p className="register-intro-description">
            Your personal AI-powered problem-solving companion.
            Explore ideas, solve challenges and discover a smarter
            way to learn.
          </p>

          <div className="register-feature-list">

            <div className="register-feature">
              <div className="register-feature-icon">
                <BrainCircuit size={19} />
              </div>

              <div>
                <h3>Intelligent AI Assistance</h3>
                <p>Get helpful answers to your questions.</p>
              </div>
            </div>

            <div className="register-feature">
              <div className="register-feature-icon">
                <Zap size={19} />
              </div>

              <div>
                <h3>Smarter Problem Solving</h3>
                <p>Explore solutions and understand concepts.</p>
              </div>
            </div>

            <div className="register-feature">
              <div className="register-feature-icon">
                <ShieldCheck size={19} />
              </div>

              <div>
                <h3>Personalized Experience</h3>
                <p>Your own space for learning and exploring.</p>
              </div>
            </div>

          </div>

          <div className="register-orbit">
            <div className="orbit-ring orbit-ring-one"></div>
            <div className="orbit-ring orbit-ring-two"></div>
            <div className="orbit-center">
              <BrainCircuit size={48} />
            </div>
            <span className="orbit-dot orbit-dot-one"></span>
            <span className="orbit-dot orbit-dot-two"></span>
            <span className="orbit-dot orbit-dot-three"></span>
          </div>

        </section>

        {/* Registration card */}
        <section className="register-card">

          <div className="register-card-top">

            <div className="register-card-icon">
              <Sparkles size={22} />
            </div>

            <div>
              <span className="register-card-eyebrow">
                CREATE YOUR ACCOUNT
              </span>

              <h2>Join SolveX AI</h2>

              <p>
                Start your journey with intelligent AI assistance.
              </p>
            </div>

          </div>

          {/* Google button */}
          <button
            type="button"
            className="register-google-button"
            onClick={handleGoogleSignIn}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.42 37.9 46.98 31.75 46.98 24.55z"/>
              <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.91 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>

            <span>Continue with Google</span>
          </button>

          <div className="register-divider">
            <span></span>
            <p>OR REGISTER WITH EMAIL</p>
            <span></span>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="register-form">

            <div className="register-field">
              <label htmlFor="register-name">Full name</label>

              <div className="register-input-wrapper">
                <User size={18} />

                <input
                  id="register-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                  maxLength={60}
                  required
                />
              </div>
            </div>

            <div className="register-field">
              <label htmlFor="register-email">Email address</label>

              <div className="register-input-wrapper">
                <Mail size={18} />

                <input
                  id="register-email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="register-field">
              <label htmlFor="register-password">Password</label>

              <div className="register-input-wrapper">
                <Lock size={18} />

                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="At least 8 characters"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="register-eye-button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="register-field">
              <label htmlFor="register-confirm-password">
                Confirm password
              </label>

              <div className="register-input-wrapper">
                <Lock size={18} />

                <input
                  id="register-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Enter your password again"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="register-eye-button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="register-message register-error">
                {error}
              </div>
            )}

            {success && (
              <div className="register-message register-success">
                <CheckCircle2 size={17} />
                {success}
              </div>
            )}

            <button
              type="submit"
              className="register-submit-button"
              disabled={loading}
            >
              {loading ? (
                "Creating account..."
              ) : (
                <>
                  Create Account
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          <p className="register-bottom-text">
            Already registered?
            <Link to="/login"> Sign in here</Link>
          </p>

          <div className="register-security">
            <ShieldCheck size={15} />
            <span>Your information is protected.</span>
          </div>

        </section>

      </main>

      <footer className="register-footer">
        <span>© 2026 SolveX AI</span>
        <span>Designed for smarter thinking.</span>
      </footer>

    </div>
  );
}

export default Register;
