
import { useState } from "react";
import {
  ShieldCheck,
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CircleCheck,
  LoaderCircle
} from "lucide-react";
import "./Auth.css";

function Register({ onNavigate }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setSuccess(false);
    setLoading(true);

    try {
      const response = await fetch(
        "https://humanshield-backend.vercel.app/register",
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
            : "Registration failed"
        );
      }

      setSuccess(true);
      setMessage("Account created successfully!");

      setForm({
        name: "",
        email: "",
        password: ""
      });

      setShowPassword(false);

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
          JOIN HUMANSHIELD
        </div>

        <h2>Create your account</h2>

        <p className="auth-subtitle">
          Your journey towards a safer digital future
          starts here.
        </p>

        <label htmlFor="register-name">
          Full name
        </label>

        <div className="auth-input-wrapper">
          <UserRound
            size={19}
            className="auth-field-icon"
          />

          <input
            id="register-name"
            type="text"
            placeholder="Enter your full name"
            autoComplete="name"
            value={form.name}
            required
            minLength={2}
            maxLength={100}
            onChange={(e) =>
              setForm({
                ...form,
                name: e.target.value
              })
            }
          />
        </div>

        <label htmlFor="register-email">
          Email address
        </label>

        <div className="auth-input-wrapper">
          <Mail size={19} className="auth-field-icon" />

          <input
            id="register-email"
            type="email"
            placeholder="Enter your email"
            autoComplete="email"
            value={form.email}
            required
            onChange={(e) =>
              setForm({
                ...form,
                email: e.target.value
              })
            }
          />
        </div>

        <label htmlFor="register-password">
          Password
        </label>

        <div className="auth-input-wrapper">
          <LockKeyhole
            size={19}
            className="auth-field-icon"
          />

          <input
            id="register-password"
            type={showPassword ? "text" : "password"}
            placeholder="Create a password"
            autoComplete="new-password"
            value={form.password}
            required
            minLength={8}
            maxLength={128}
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

        <div className="auth-password-hint">
          Use at least 8 characters.
        </div>

        {message && (
          <div
            className={
              `auth-message ${success ? "success" : "error"}`
            }
            role={success ? "status" : "alert"}
          >
            {success
              ? <CircleCheck size={18} />
              : <AlertCircle size={18} />
            }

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
              Creating account...
            </>
          ) : (
            <>
              Create account
              <ArrowRight size={19} />
            </>
          )}
        </button>

        <p className="auth-switch">
          Already have an account?{" "}
          <button
            type="button"
            className="auth-link"
            onClick={() => onNavigate("login")}
          >
            Sign in
          </button>
        </p>

        <div className="auth-security-note">
          <ShieldCheck size={16} />
          Build safer digital habits
        </div>

      </form>
    </div>
  );
}

export default Register;
