import { STATUS_META } from "../data/tasks";
import "./StatusBadge.css";

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || { label: status, tone: "todo" };
  return (
    <span className={`ws-status-badge tone-${meta.tone}`}>
      <span className="ws-status-dot" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

