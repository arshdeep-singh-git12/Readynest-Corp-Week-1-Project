import { useEffect } from "react";
import "./Toast.css";

export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => onDismiss(), 3600);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  return (
    <div
      className={`ws-toast ws-toast--${toast.type || "info"}`}
      role="status"
      aria-live="polite"
    >
      <span className="ws-toast-msg">{toast.message}</span>
      <button
        type="button"
        className="ws-toast-close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        ✕
      </button>
    </div>
  );
}

