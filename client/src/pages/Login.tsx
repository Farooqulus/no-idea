import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Code2,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { createDemoAccount, verifyDemoCredentials } from "../services/auth";

type AuthMode = "login" | "signup";
type Role = "ideator" | "developer";
type FormStatus = "idle" | "loading" | "error";
type FieldErrors = { email?: string; password?: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_PASSWORD_LENGTH = 128;

const starPositions = [
  { left: "13%", top: "18%", size: 3, tone: "ice" },
  { left: "28%", top: "72%", size: 4, tone: "amber" },
  { left: "79%", top: "19%", size: 3, tone: "muted" },
  { left: "88%", top: "62%", size: 4, tone: "ice" },
  { left: "9%", top: "57%", size: 3, tone: "muted" },
  { left: "69%", top: "84%", size: 3, tone: "amber" },
  { left: "45%", top: "10%", size: 2, tone: "muted" },
  { left: "93%", top: "36%", size: 2, tone: "amber" },
];

export default function Login() {
  const [, navigate] = useLocation();
  const initialRole: Role = new URLSearchParams(window.location.search).get("role") === "developer"
    ? "developer"
    : "ideator";
  const [role, setRole] = useState<Role>(initialRole);
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const clearFeedback = () => {
    setStatus("idle");
    setFieldErrors({});
    setFormError("");
    setNotice("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("");
    setFormError("");

    const normalizedEmail = email.trim().toLowerCase();
    const nextErrors: FieldErrors = {};
    if (!normalizedEmail) nextErrors.email = "Enter your email address.";
    else if (!EMAIL_PATTERN.test(normalizedEmail)) nextErrors.email = "Enter a valid email address.";

    if (!password) nextErrors.password = "Enter your password.";
    else if (password.length > MAX_PASSWORD_LENGTH) nextErrors.password = "Password must be 128 characters or fewer.";
    else if (mode === "signup" && password.length < 8) nextErrors.password = "Use at least 8 characters for a new password.";

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus("error");
      return;
    }

    setStatus("loading");
    const result = mode === "signup"
      ? await createDemoAccount(normalizedEmail, password)
      : await verifyDemoCredentials(normalizedEmail, password);

    if (!result.ok) {
      setStatus("error");
      if (result.error === "account-exists") {
        setFormError("An account already exists for this email. Switch to Log In instead.");
      } else if (result.error === "invalid-credentials") {
        setFormError("Email or password is incorrect. Check both fields or create a demo account first.");
      } else {
        setFormError("Local demo authentication is unavailable in this browser. Try HTTPS or localhost.");
      }
      return;
    }

    try {
      localStorage.setItem("noidea-session", "mock-session");
      localStorage.setItem("noidea-role", role);
      localStorage.setItem("noidea-user-email", normalizedEmail);
      window.setTimeout(() => navigate("/mode-select"), 350);
    } catch {
      setStatus("error");
      setFormError("This browser could not save the local demo session. Check its storage settings and try again.");
    }
  };

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    clearFeedback();
  };

  return (
    <main className="login-screen">
      <div className="login-starfield" aria-hidden="true">
        {starPositions.map((star, index) => (
          <span
            className={`login-star login-star-${star.tone}`}
            key={index}
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              animationDelay: `${index * -0.37}s`,
            }}
          />
        ))}
      </div>
      <div className="login-orbit-glow" aria-hidden="true" />

      <Link href="/" className="login-brand" aria-label="NO IDEA home">
        <span className="login-brand-mark">◌</span>
        <span>NO IDEA</span>
        <small>FIELD_01</small>
      </Link>

      <section className="login-content" aria-labelledby="login-title">
        <header className="login-heading">
          <p className="login-kicker"><Sparkles size={13} /> FIELD ACCESS / 001</p>
          <h1 id="login-title">
            {mode === "login" ? <>Log in to access<br /><em>your field.</em></> : <>Step into<br /><em>the field.</em></>}
          </h1>
          <p>{mode === "login" ? "Pick up the thread and keep your next idea moving." : "Create a local demo profile and choose your orbit."}</p>
        </header>

        <div className="login-tabs" role="tablist" aria-label="Account access">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={mode === "login" ? "active" : ""}
            onClick={() => changeMode("login")}
          >
            LOG IN
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            className={mode === "signup" ? "active" : ""}
            onClick={() => changeMode("signup")}
          >
            SIGN UP
          </button>
        </div>

        <section className="login-card" aria-label={mode === "login" ? "Log in form" : "Sign up form"}>
          <div className="login-role-picker" role="radiogroup" aria-label="Choose your role">
            <span className="login-role-label">I’M HERE AS</span>
            <div className="login-role-options">
              <button
                type="button"
                role="radio"
                aria-checked={role === "ideator"}
                className={role === "ideator" ? "active" : ""}
                onClick={() => setRole("ideator")}
              >
                <Bot size={15} /> Ideator
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={role === "developer"}
                className={role === "developer" ? "active developer" : "developer"}
                onClick={() => setRole("developer")}
              >
                <Code2 size={15} /> Developer
              </button>
            </div>
          </div>

          <form className="login-form" onSubmit={submit} noValidate>
            <label className="login-field">
              <span>Email address</span>
              <span className={`login-input-wrap ${fieldErrors.email ? "has-error" : ""}`}>
                <Mail size={17} aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(event) => { setEmail(event.target.value); clearFeedback(); }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  aria-label="Email address"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
                  required
                />
              </span>
              {fieldErrors.email && <span id="login-email-error" className="login-field-error" role="alert">{fieldErrors.email}</span>}
            </label>

            <label className="login-field">
              <span>Password</span>
              <span className={`login-input-wrap ${fieldErrors.password ? "has-error" : ""}`}>
                <LockKeyhole size={17} aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => { setPassword(event.target.value); clearFeedback(); }}
                  placeholder={mode === "signup" ? "At least 8 characters" : "Enter your password"}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  aria-label="Password"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
                  maxLength={MAX_PASSWORD_LENGTH}
                  required
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
              {fieldErrors.password && <span id="login-password-error" className="login-field-error" role="alert">{fieldErrors.password}</span>}
            </label>

            <div className="login-help-row">
              <span className="login-help-hint">{mode === "signup" ? "8+ characters" : ""}</span>
              {mode === "login" && (
                <button
                  type="button"
                  className="login-forgot"
                  onClick={() => { setStatus("idle"); setNotice("Password recovery isn’t connected in local demo mode."); setFormError(""); }}
                >
                  Forgot password?
                </button>
              )}
            </div>
            {formError && <p className="login-form-error" role="alert">{formError}</p>}
            {notice && <p className="login-notice" role="status">{notice}</p>}

            <button className="login-submit" type="submit" disabled={status === "loading"}>
              {status === "loading" ? (
                <><LoaderCircle className="spin" size={16} /> Checking the field…</>
              ) : (
                <>{mode === "login" ? "Log in" : "Create demo account"} <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <div className="login-divider"><span>OR</span></div>
          <p className="login-switch-copy">
            {mode === "login" ? "New to the field?" : "Already have an account?"}{" "}
            <button type="button" onClick={() => changeMode(mode === "login" ? "signup" : "login")}>
              {mode === "login" ? "Sign up" : "Log in"}
            </button>
          </p>
          <p className="login-demo-note"><LockKeyhole size={12} /> Demo only · credentials stay in this browser; not production auth</p>
        </section>

        <Link href="/" className="login-back-link"><ArrowLeft size={14} /> Back to the field</Link>
      </section>

      <footer className="login-meta">
        <span>IDEATOR / BUILDER / NO IDEA</span>
        <span>STATUS: OPEN TO SIGNALS</span>
      </footer>
    </main>
  );
}
