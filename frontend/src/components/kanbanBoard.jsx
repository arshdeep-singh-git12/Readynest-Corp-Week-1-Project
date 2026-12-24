import { TASK_STATUS } from "../data/tasks";
import Taskcard from "./Taskcard";
import "./kanbanBoard.css";

const COLUMNS = [
  {
    key: "todo",
    label: "To Do",
    tone: "todo",
    statuses: [TASK_STATUS.TODO],
  },
  {
    key: "progress",
    label: "In Progress",
    tone: "progress",
    statuses: [TASK_STATUS.IN_PROGRESS, TASK_STATUS.CHANGES_REQUESTED],
  },
  {
    key: "submitted",
    label: "Submitted",
    tone: "submitted",
    statuses: [TASK_STATUS.SUBMITTED],
  },
  {
    key: "review",
    label: "In Review",
    tone: "review",
    statuses: [TASK_STATUS.IN_REVIEW],
  },
  {
    key: "completed",
    label: "Completed",
    tone: "done",
    statuses: [TASK_STATUS.COMPLETED],
  },
];

export default function KanbanBoard({ tasks, onTaskClick }) {
  return (
    <section className="kanban-board-5" aria-label="Kanban task board">
      {COLUMNS.map((col) => {
        const items = tasks.filter((t) => col.statuses.includes(t.status));
        return (
          <div key={col.key} className="kanban-column">
            <header className="kanban-col-header">
              <div className="kanban-col-title">
                <span
                  className={`col-dot col-dot--${col.tone}`}
                  aria-hidden="true"
                />
                <h3>{col.label}</h3>
              </div>
              <span className="col-subcount">
                {items.length} {items.length === 1 ? "task" : "tasks"}
              </span>
            </header>

            <div className="kanban-col-body">
              {items.length === 0 ? (
                <p className="kanban-empty">No tasks</p>
              ) : (
                items.map((task) => (
                  <Taskcard
                    key={task.id}
                    task={task}
                    onClick={onTaskClick}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
