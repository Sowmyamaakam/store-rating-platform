import { AlertCircle, CheckCircle2, X } from "lucide-react";

export function Alert({ type = "error", children, onClose }) {
  return (
    <div className={`alert ${type}`} role="status">
      {type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
      <span>{children}</span>
      {onClose && (
        <button className="icon-button" onClick={onClose} aria-label="Dismiss">
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export function EmptyState({ children }) {
  return <div className="empty-state">{children}</div>;
}
