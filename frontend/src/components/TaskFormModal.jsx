import { useEffect, useState } from "react";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  toDateInputValue
} from "../utils/taskHelpers";

const EMPTY_FORM = {
  title: "",
  description: "",
  priority: "Medium",
  status: "Pending",
  dueDate: ""
};

export default function TaskFormModal({
  isOpen,
  editingTask,
  isSubmitting,
  serverError,
  onClose,
  onSubmit
}) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setFormData({
        title: editingTask.title || "",
        description: editingTask.description || "",
        priority: editingTask.priority || "Medium",
        status: editingTask.status || "Pending",
        dueDate: toDateInputValue(editingTask.dueDate)
      });
    } else {
      setFormData(EMPTY_FORM);
    }
    setValidationError("");
  }, [isOpen, editingTask]);

  if (!isOpen) return null;

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (field === "title" && validationError) {
      setValidationError("");
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedTitle = formData.title.trim();

    if (!trimmedTitle) {
      setValidationError("Task title is required.");
      return;
    }

    if (trimmedTitle.length > 120) {
      setValidationError("Task title cannot exceed 120 characters.");
      return;
    }

    onSubmit({
      title: trimmedTitle,
      description: formData.description.trim(),
      priority: formData.priority,
      status: formData.status,
      dueDate: formData.dueDate ? formData.dueDate : null
    });
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="modal">
        <div className="modal__header">
          <h2 id="task-modal-title" className="modal__title">
            {editingTask ? "Edit Task" : "Create New Task"}
          </h2>
          <button
            type="button"
            className="modal__close"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <form className="task-form" onSubmit={handleSubmit} noValidate>
          {(validationError || serverError) && (
            <div className="alert alert--error" role="alert">
              {validationError || serverError}
            </div>
          )}

          <div className="form-field">
            <label htmlFor="task-title" className="form-label">
              Title <span className="required-mark">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              className="input"
              placeholder="e.g., Prepare sprint review slides"
              maxLength={120}
              value={formData.title}
              onChange={handleChange("title")}
              disabled={isSubmitting}
              autoFocus
            />
          </div>

          <div className="form-field">
            <label htmlFor="task-description" className="form-label">
              Description
            </label>
            <textarea
              id="task-description"
              className="textarea"
              rows={3}
              maxLength={1000}
              placeholder="Add notes, acceptance criteria, or links..."
              value={formData.description}
              onChange={handleChange("description")}
              disabled={isSubmitting}
            />
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="task-priority" className="form-label">
                Priority
              </label>
              <select
                id="task-priority"
                className="select"
                value={formData.priority}
                onChange={handleChange("priority")}
                disabled={isSubmitting}
              >
                {TASK_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="task-status" className="form-label">
                Status
              </label>
              <select
                id="task-status"
                className="select"
                value={formData.status}
                onChange={handleChange("status")}
                disabled={isSubmitting}
              >
                {TASK_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="task-due-date" className="form-label">
              Due Date
            </label>
            <input
              id="task-due-date"
              type="date"
              className="input"
              value={formData.dueDate}
              onChange={handleChange("dueDate")}
              disabled={isSubmitting}
            />
          </div>

          <div className="modal__actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? editingTask
                  ? "Saving..."
                  : "Creating..."
                : editingTask
                  ? "Save Changes"
                  : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
