import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  UserRound,
} from "lucide-react";
import { apiRequest, CLASS_OPTIONS } from "../api.js";
import Brand from "./Brand.jsx";

const copyByMode = {
  signin: {
    eyebrow: "WELCOME BACK",
    title: "Your next step starts here.",
    description: "Sign in to pick up where you left off and keep your learning moving.",
    heading: "Good to see you.",
    subheading: "Sign in to your learning space.",
  },
  signup: {
    eyebrow: "YOUR LEARNING JOURNEY",
    title: "Make room for an aha moment.",
    description: "Create your account for thoughtful maths support, made for your class.",
    heading: "Let’s get started.",
    subheading: "Create your Sai Success Point account.",
  },
  forgot: {
    eyebrow: "A FRESH START",
    title: "We’ll help you find your way back.",
    description: "Enter the email on your account and we’ll send a four-digit reset code.",
    heading: "Reset your password.",
    subheading: "We’ll email you a one-time four-digit code.",
  },
  reset: {
    eyebrow: "ALMOST THERE",
    title: "One small step to a fresh start.",
    description: "Enter the four-digit code from your email and choose a new password.",
    heading: "Set a new password.",
    subheading: "Your reset code is valid for 10 minutes.",
  },
};

export default function AuthPage({ mode, setMode, initialEmail, initialClass, onAuth, onBack }) {
  const [name, setName] = useState("");
  const [emailId, setEmailId] = useState(initialEmail || "");
  const [className, setClassName] = useState(initialClass || "");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const copy = copyByMode[mode] || copyByMode.signin;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");

    try {
      if (mode === "signup") {
        const result = await apiRequest("/auth/signup", {
          method: "POST",
          body: { name, emailId, className, password },
        });
        onAuth(result);
      } else if (mode === "signin") {
        const result = await apiRequest("/auth/signin", {
          method: "POST",
          body: { emailId, password },
        });
        onAuth(result);
      } else if (mode === "forgot") {
        const result = await apiRequest("/auth/forgot-password", {
          method: "POST",
          body: { emailId },
        });
        setMessage(result.message || "If your account exists, a reset code is on its way.");
        setMode("reset");
      } else {
        const result = await apiRequest("/auth/reset-password", {
          method: "POST",
          body: { emailId, otp, newPassword: password },
        });
        setMessage(result.message || "Password updated. You can sign in now.");
        setPassword("");
        setOtp("");
        setMode("signin");
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-topbar">
        <Brand />
        <button className="back-home" onClick={onBack}><ArrowLeft size={16} /> Back to home</button>
      </div>
      <div className="auth-layout">
        <section className="auth-story">
          <div className="auth-story-orbit orbit-one" />
          <div className="auth-story-orbit orbit-two" />
          <div className="auth-story-content">
            <span className="auth-story-eyebrow">{copy.eyebrow}</span>
            <h1>{copy.title}</h1>
            <p>{copy.description}</p>
            <div className="auth-story-note">
              <span className="story-note-symbol">∑</span>
              <span>Understand the idea.<br /><strong>Then solve anything.</strong></span>
            </div>
            <div className="auth-story-footer">Sai Success Point <span>·</span> Mathematics for Classes 5–12</div>
          </div>
        </section>

        <section className="auth-form-side">
          <div className="auth-card">
            <div className="auth-form-heading">
              <span className="auth-icon"><UserRound size={20} /></span>
              <h2>{copy.heading}</h2>
              <p>{copy.subheading}</p>
            </div>

            {message && <div className="notice notice-success" role="status">{message}</div>}
            {error && <div className="notice notice-error" role="alert">{error}</div>}

            <form onSubmit={handleSubmit} className="auth-form">
              {mode === "signup" && (
                <label className="field">
                  <span>Your name</span>
                  <div className="input-wrap">
                    <UserRound size={17} />
                    <input
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="e.g. Aanya Sharma"
                      required
                      maxLength={100}
                    />
                  </div>
                </label>
              )}

              <label className="field">
                <span>Email address</span>
                <div className="input-wrap">
                  <Mail size={17} />
                  <input
                    type="email"
                    autoComplete="email"
                    value={emailId}
                    onChange={(event) => setEmailId(event.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </label>

              {mode === "signup" && (
                <label className="field">
                  <span>Your class</span>
                  <div className="input-wrap select-wrap">
                    <span className="class-select-mark">09</span>
                    <select value={className} onChange={(event) => setClassName(event.target.value)} required>
                      <option value="" disabled>Select your class</option>
                      {CLASS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>
                </label>
              )}

              {mode === "reset" && (
                <label className="field">
                  <span>Four-digit code</span>
                  <div className="input-wrap">
                    <KeyRound size={17} />
                    <input
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      value={otp}
                      onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 4))}
                      placeholder="Enter code from email"
                      pattern="\d{4}"
                      maxLength={4}
                      required
                    />
                  </div>
                </label>
              )}

              {(mode === "signin" || mode === "signup" || mode === "reset") && (
                <label className="field">
                  <span>{mode === "reset" ? "New password" : "Password"}</span>
                  <div className="input-wrap">
                    <KeyRound size={17} />
                    <input
                      type={showPassword ? "text" : "password"}
                      autoComplete={mode === "signin" ? "current-password" : "new-password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder={mode === "reset" ? "Choose a new password" : "At least 8 characters"}
                      minLength={8}
                      maxLength={72}
                      required
                    />
                    <button
                      className="password-toggle"
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </label>
              )}

              {mode === "signin" && (
                <div className="form-trailing">
                  <button type="button" className="inline-link" onClick={() => { setError(""); setMessage(""); setMode("forgot"); }}>
                    Forgot password?
                  </button>
                </div>
              )}

              <button className="button button-primary auth-submit" type="submit" disabled={busy}>
                {busy ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset code" : "Update password"}
                {!busy && <ArrowRight size={17} />}
              </button>
            </form>

            <div className="auth-switch">
              {mode === "signin" ? (
                <>New to Sai Success Point? <button onClick={() => { setError(""); setMessage(""); setMode("signup"); }}>Create an account</button></>
              ) : mode === "signup" ? (
                <>Already have an account? <button onClick={() => { setError(""); setMessage(""); setMode("signin"); }}>Sign in</button></>
              ) : mode === "forgot" ? (
                <button onClick={() => { setError(""); setMessage(""); setMode("signin"); }}>Back to sign in</button>
              ) : (
                <button onClick={() => { setError(""); setMessage(""); setMode("forgot"); }}>Send a new code</button>
              )}
            </div>
            <p className="auth-privacy">Your learning account is just for you.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
