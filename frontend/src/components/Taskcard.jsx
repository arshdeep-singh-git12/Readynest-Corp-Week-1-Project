import { formatDateLabel, isTaskOverdue } from "../data/tasks";
import StatusBadge from "./StatusBadge";
import "./Taskcard.css";

export default function Taskcard({ task, onClick }) {
  const categoryKey = task.category.toLowerCase();
  const overdue = isTaskOverdue(task);

  return (
    <article
      className={`task-card ${onClick ? "task-card--clickable" : ""}`}
      onClick={onClick ? () => onClick(task) : undefined}
    >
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
          <span className={overdue ? "task-overdue-text" : ""}>
            {formatDateLabel(task.dueDate)}
            {overdue ? " · Overdue" : ""}
          </span>
        </div>
        <span className={`task-priority prio-${task.priority.toLowerCase()}`}>
          {task.priority}
        </span>
      </div>
    </article>
  );
}
