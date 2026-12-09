
import { useState } from "react";
import {
  ShieldCheck,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  LoaderCircle
} from "lucide-react";
import "./Auth.css";

function Login({ onNavigate, onLogin }) {
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "https://humanshield-backend.vercel.app/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Login failed"
        );
      }

      onLogin(data.access_token);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>

        <div className="auth-brand-icon">
          <ShieldCheck size={36} strokeWidth={1.7} />
        </div>

        <div className="auth-eyebrow">
          HUMANSHIELD SECURITY
        </div>

        <h2>Welcome back</h2>

        <p className="auth-subtitle">
          Secure your digital world with HumanShield.
        </p>

        <label htmlFor="login-email">
          Email address
        </label>

        <div className="auth-input-wrapper">
          <Mail size={19} className="auth-field-icon" />

          <input
            id="login-email"
            type="email"
            placeholder="Enter your email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />
        </div>

        <label htmlFor="login-password">
          Password
        </label>

        <div className="auth-input-wrapper">
          <LockKeyhole
            size={19}
            className="auth-field-icon"
          />

          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            value={form.password}
            onChange={(e) =>
              setForm({
                ...form,
                password: e.target.value
              })
            }
          />

          <button
            type="button"
            className="auth-password-toggle"
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            onClick={() =>
              setShowPassword(!showPassword)
            }
          >
            {showPassword
              ? <EyeOff size={19} />
              : <Eye size={19} />
            }
          </button>
        </div>

        {message && (
          <div className="auth-message error" role="alert">
            <AlertCircle size={18} />
            <span>{message}</span>
          </div>
        )}

        <button
          type="submit"
          className="auth-submit"
          disabled={loading}
        >
          {loading ? (
            <>
              <LoaderCircle
                size={19}
                className="auth-spinner"
              />
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight size={19} />
            </>
          )}
        </button>

        <p className="auth-switch">
          Don't have an account?{" "}
          <button
            type="button"
            className="auth-link"
            onClick={() => onNavigate("register")}
          >
            Create account
          </button>
        </p>

        <div className="auth-security-note">
          <ShieldCheck size={16} />
          Security starts with awareness
        </div>

      </form>
    </div>
  );
}

export default Login;
