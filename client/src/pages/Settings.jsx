import { KeyRound, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { Alert } from "../components/Feedback.jsx";
import { Field, mapErrors } from "../components/FormFields.jsx";
import { Layout } from "../components/Layout.jsx";
import { api } from "../lib/api.js";

export function Settings() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");

  function change(event) {
    setForm((curr) => ({ ...curr, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setErrors({});
    setMessage("");
    setSuccess("");
    if (form.newPassword !== form.confirmPassword) {
      setErrors({ confirmPassword: "Passwords do not match" });
      return;
    }
    try {
      const data = await api("/auth/password", {
        method: "PATCH",
        body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword }),
      });
      setSuccess(data.message);
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setMessage(err.message);
      setErrors(mapErrors(err));
    }
  }

  return (
    <Layout title="Password" description="Keep your account credentials secure">
      <section className="settings-layout">
        <div className="settings-note"><span><LockKeyhole size={22} /></span><h2>Password requirements</h2><p>Use 8-16 characters with at least one uppercase letter and one special character.</p></div>
        <form className="settings-form" onSubmit={submit}>
          <div className="section-heading"><div><h2>Update password</h2><p>Confirm your current password before choosing a new one.</p></div><KeyRound size={21} /></div>
          {message && <Alert>{message}</Alert>}
          {success && <Alert type="success">{success}</Alert>}
          <Field label="Current password" name="currentPassword" type="password" value={form.currentPassword} onChange={change} error={errors.currentPassword} required />
          <Field label="New password" name="newPassword" type="password" value={form.newPassword} onChange={change} error={errors.newPassword} required />
          <Field label="Confirm new password" name="confirmPassword" type="password" value={form.confirmPassword} onChange={change} error={errors.confirmPassword} required />
          <button className="primary-button">Update password</button>
        </form>
      </section>
    </Layout>
  );
}
