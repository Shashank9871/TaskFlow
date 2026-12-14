export default function DeleteConfirmModal({
  task,
  isDeleting,
  error,
  onCancel,
  onConfirm
}) {
  if (!task) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) onCancel();
      }}
    >
      <div className="modal modal--sm">
        <div className="modal__header">
          <h2 id="delete-modal-title" className="modal__title">
            Delete Task
          </h2>
          <button
            type="button"
            className="modal__close"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <div className="modal__body">
          {error && (
            <div className="alert alert--error" role="alert">
              {error}
            </div>
          )}
          <p className="confirm-text">
            Are you sure you want to delete{" "}
            <strong>&ldquo;{task.title}&rdquo;</strong>? This action cannot be
            undone.
          </p>
        </div>

        <div className="modal__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete Task"}
          </button>
        </div>
      </div>
    </div>
  );
}
