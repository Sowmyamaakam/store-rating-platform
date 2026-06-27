import { ArrowRight, Check, Eye, EyeOff, Star } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { Alert } from "../components/Feedback.jsx";
import { Field, TextArea, mapErrors } from "../components/FormFields.jsx";

const emptyForm = { name: "", email: "", address: "", password: "" };

export function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function change(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setErrors((current) => ({ ...current, [event.target.name]: undefined }));
  }

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    setErrors({});
    try {
      if (mode === "login") await login({ email: form.email, password: form.password });
      else await register(form);
    } catch (error) {
      setMessage(error.message);
      setErrors(mapErrors(error));
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setErrors({});
    setMessage("");
  }

  return (
    <main className="auth-page">
      <section className="auth-intro">
        <div className="auth-brand"><span className="brand-mark"><Star size={20} fill="currentColor" /></span> StoreRate</div>
        <div>
          <p className="eyebrow">Store feedback, clearly managed</p>
          <h1>Ratings people trust.<br />Insights stores can use.</h1>
          <p>One secure platform for customers, store owners, and administrators.</p>
          <ul>
            <li><Check size={17} /> Verified customer ratings</li>
            <li><Check size={17} /> Role-based access</li>
            <li><Check size={17} /> Clear performance insights</li>
          </ul>
        </div>
        <small>Store Rating Platform</small>
      </section>
      <section className="auth-panel">
        <form className="auth-form" onSubmit={submit}>
          <div>
            <p className="eyebrow">{mode === "login" ? "Welcome back" : "Join StoreRate"}</p>
            <h2>{mode === "login" ? "Sign in to your account" : "Create your account"}</h2>
            <p>{mode === "login" ? "Use your account credentials to continue." : "Register as a normal user to rate stores."}</p>
          </div>
          <div className="segmented" aria-label="Authentication mode">
            <button type="button" className={mode === "login" ? "active" : ""} onClick={() => switchMode("login")}>Sign in</button>
            <button type="button" className={mode === "register" ? "active" : ""} onClick={() => switchMode("register")}>Register</button>
          </div>
          {message && <Alert>{message}</Alert>}
          {mode === "register" && (
            <>
              <Field label="Full name" name="name" value={form.name} onChange={change} error={errors.name} placeholder="Minimum 20 characters" required />
              <TextArea label="Address" name="address" value={form.address} onChange={change} error={errors.address} placeholder="Your complete address" rows="3" required />
            </>
          )}
          <Field label="Email address" name="email" type="email" value={form.email} onChange={change} error={errors.email} placeholder="you@example.com" required />
          <label className="field">
            <span>Password</span>
            <span className="password-input">
              <input name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={change} className={errors.password ? "invalid" : ""} placeholder={mode === "register" ? "8-16 characters" : "Your password"} required />
              <button type="button" className="icon-button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
            {errors.password && <small className="field-error">{errors.password}</small>}
          </label>
          <button className="primary-button auth-submit" disabled={submitting}>
            {submitting ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
            {!submitting && <ArrowRight size={18} />}
          </button>
        </form>
      </section>
    </main>
  );
}
