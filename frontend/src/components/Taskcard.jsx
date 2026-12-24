import { formatDateLabel } from "../data/tasks";
import StatusBadge from "./StatusBadge";
import "./Taskcard.css";

const STATUSES = ["To Do", "In Progress", "Done"];

export default function Taskcard({ task, onMoveStatus }) {
  const categoryKey = task.category.toLowerCase();
  const isDone = task.status === "Done" || task.status === "APPROVED";

  return (
    <article className="task-card">
      <div className="task-card-top">
        <span className={`task-category cat-${categoryKey}`}>
          {task.category}
        </span>
        <StatusBadge status={task.status} />
      </div>

      <h4 className="task-title">{task.title}</h4>
      <p className="task-desc">{task.description}</p>

      <div className="task-meta">
        <div className="task-assignee">
          <span className="task-avatar" aria-hidden="true">
            {task.initials}
          </span>
          <span>{formatDateLabel(task.dueDate)}</span>
        </div>
        <span className={`task-priority prio-${task.priority.toLowerCase()}`}>
          {task.priority}
        </span>
      </div>

      {onMoveStatus && (
        <div className="task-footer">
          <button
            type="button"
            className={`complete-toggle ${isDone ? "is-done" : ""}`}
            onClick={() =>
              onMoveStatus(task.id, isDone ? "In Progress" : "Done")
            }
          >
            <span className="check-circle" aria-hidden="true">
              {isDone ? "✓" : ""}
            </span>
            <span>{isDone ? "Completed" : "Mark complete"}</span>
          </button>

          <select
            aria-label={`Change status for ${task.title}`}
            className="task-status-mini"
            value={task.status}
            onChange={(e) => onMoveStatus(task.id, e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      )}
    </article>
  );
}
