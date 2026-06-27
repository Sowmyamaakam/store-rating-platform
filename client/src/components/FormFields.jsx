export function Field({ label, error, hint, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input className={error ? "invalid" : ""} {...props} />
      {error ? <small className="field-error">{error}</small> : hint ? <small>{hint}</small> : null}
    </label>
  );
}

export function TextArea({ label, error, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea className={error ? "invalid" : ""} {...props} />
      {error ? <small className="field-error">{error}</small> : null}
    </label>
  );
}

export function Select({ label, children, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select {...props}>{children}</select>
    </label>
  );
}

export function mapErrors(error) {
  return Object.fromEntries((error.fields || []).map((item) => [item.field, item.message]));
}
