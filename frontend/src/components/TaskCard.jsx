import {
  TASK_STATUSES,
  formatDueDate,
  isOverdue
} from "../utils/taskHelpers";

const PRIORITY_CLASS = {
  Low: "badge--low",
  Medium: "badge--medium",
  High: "badge--high"
};

const STATUS_CLASS = {
  Pending: "status-select--pending",
  "In Progress": "status-select--progress",
  Completed: "status-select--completed"
};

export default function TaskCard({
  task,
  isUpdatingStatus,
  onStatusChange,
  onEdit,
  onDelete
}) {
  const overdue = isOverdue(task.dueDate, task.status);
  const isCompleted = task.status === "Completed";

  return (
    <article className={`task-card${isCompleted ? " task-card--completed" : ""}`}>
      <div className="task-card__header">
        <span className={`badge ${PRIORITY_CLASS[task.priority] || "badge--medium"}`}>
          {task.priority} Priority
        </span>

        <label className="sr-only" htmlFor={`status-${task._id}`}>
          Change status for {task.title}
        </label>
        <select
          id={`status-${task._id}`}
          className={`status-select ${STATUS_CLASS[task.status] || ""}`}
          value={task.status}
          disabled={isUpdatingStatus}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
        >
          {TASK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div className="task-card__body">
        <h3 className="task-card__title">{task.title}</h3>
        {task.description ? (
          <p className="task-card__description">{task.description}</p>
        ) : (
          <p className="task-card__description task-card__description--empty">
            No description provided.
          </p>
        )}
      </div>

      <div className="task-card__footer">
        <span className={`task-card__due${overdue ? " is-overdue" : ""}`}>
          {overdue ? "Overdue: " : "Due: "}
          {formatDueDate(task.dueDate)}
        </span>

        <div className="task-card__actions">
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => onEdit(task)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn--danger-outline btn--sm"
            onClick={() => onDelete(task)}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
