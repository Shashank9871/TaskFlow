import { useCallback, useEffect, useRef, useState } from "react";
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
  updateTaskStatus
} from "./api/taskApi";
import DeleteConfirmModal from "./components/DeleteConfirmModal";
import FilterBar from "./components/FilterBar";
import StatsGrid from "./components/StatsGrid";
import TaskCard from "./components/TaskCard";
import TaskFormModal from "./components/TaskFormModal";

const INITIAL_STATS = {
  total: 0,
  pending: 0,
  inProgress: 0,
  completed: 0
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(INITIAL_STATS);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [updatingStatusId, setUpdatingStatusId] = useState(null);
  const latestRequestRef = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 220);
    return () => clearTimeout(timer);
  }, [search]);

  const loadTasks = useCallback(async () => {
    const requestId = ++latestRequestRef.current;
    setIsLoading(true);
    setLoadError("");

    try {
      const response = await fetchTasks({
        status: statusFilter,
        priority: priorityFilter,
        search: debouncedSearch
      });
      if (requestId !== latestRequestRef.current) return;
      setTasks(response.data || []);
      setStats(response.stats || INITIAL_STATS);
    } catch (error) {
      if (requestId !== latestRequestRef.current) return;
      setLoadError(error.message || "Failed to load tasks.");
    } finally {
      if (requestId === latestRequestRef.current) {
        setIsLoading(false);
      }
    }
  }, [statusFilter, priorityFilter, debouncedSearch]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== "Escape") return;
      if (isFormOpen && !isSubmitting) {
        setIsFormOpen(false);
        setEditingTask(null);
        setFormError("");
      } else if (taskToDelete && !isDeleting) {
        setTaskToDelete(null);
        setDeleteError("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFormOpen, isSubmitting, taskToDelete, isDeleting]);

  const openCreateModal = () => {
    setEditingTask(null);
    setFormError("");
    setIsFormOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setFormError("");
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (isSubmitting) return;
    setIsFormOpen(false);
    setEditingTask(null);
    setFormError("");
  };

  const handleFormSubmit = async (formValues) => {
    setIsSubmitting(true);
    setFormError("");
    setActionError("");

    try {
      if (editingTask) {
        await updateTask(editingTask._id, formValues);
      } else {
        await createTask(formValues);
      }
      setIsFormOpen(false);
      setEditingTask(null);
      await loadTasks();
    } catch (error) {
      setFormError(error.message || "Unable to save task.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    setUpdatingStatusId(taskId);
    setActionError("");

    try {
      await updateTaskStatus(taskId, newStatus);
      await loadTasks();
    } catch (error) {
      setActionError(error.message || "Unable to update task status.");
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const openDeleteModal = (task) => {
    setTaskToDelete(task);
    setDeleteError("");
  };

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setTaskToDelete(null);
    setDeleteError("");
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    setDeleteError("");
    setActionError("");

    try {
      await deleteTask(taskToDelete._id);
      setTaskToDelete(null);
      await loadTasks();
    } catch (error) {
      setDeleteError(error.message || "Unable to delete task.");
    } finally {
      setIsDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatusFilter("All");
    setPriorityFilter("All");
  };

  const hasFilters =
    search.trim() !== "" || statusFilter !== "All" || priorityFilter !== "All";

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container topbar__inner">
          <div className="brand">
            <div className="brand__logo" aria-hidden="true">
              TF
            </div>
            <div>
              <h1 className="brand__title">TaskFlow</h1>
              <p className="brand__subtitle">
                Organize, prioritize, and track your work
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn--primary"
            onClick={openCreateModal}
          >
            + New Task
          </button>
        </div>
      </header>

      <main className="container main-content">
        <StatsGrid
          stats={stats}
          activeStatus={statusFilter}
          onSelectStatus={setStatusFilter}
        />

        <FilterBar
          search={search}
          statusFilter={statusFilter}
          priorityFilter={priorityFilter}
          onSearchChange={setSearch}
          onStatusChange={setStatusFilter}
          onPriorityChange={setPriorityFilter}
          onResetFilters={resetFilters}
        />

        {actionError && (
          <div className="alert alert--error" role="alert">
            <span>{actionError}</span>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setActionError("")}
            >
              Dismiss
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="state-panel" role="status" aria-live="polite">
            <div className="spinner" aria-hidden="true" />
            <p className="state-panel__title">Loading tasks...</p>
          </div>
        ) : loadError ? (
          <div className="state-panel state-panel--error" role="alert">
            <p className="state-panel__title">Could not load tasks</p>
            <p className="state-panel__message">{loadError}</p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={loadTasks}
            >
              Retry
            </button>
          </div>
        ) : tasks.length === 0 ? (
          <div className="state-panel">
            <p className="state-panel__title">
              {hasFilters ? "No matching tasks found" : "No tasks yet"}
            </p>
            <p className="state-panel__message">
              {hasFilters
                ? "Try adjusting your search query or clearing active filters."
                : "Create your first task to start tracking progress in TaskFlow."}
            </p>
            {hasFilters ? (
              <button
                type="button"
                className="btn btn--secondary"
                onClick={resetFilters}
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--primary"
                onClick={openCreateModal}
              >
                + Create First Task
              </button>
            )}
          </div>
        ) : (
          <section className="tasks-section" aria-label="Task list">
            <div className="tasks-section__meta">
              <span>
                Showing <strong>{tasks.length}</strong>{" "}
                {tasks.length === 1 ? "task" : "tasks"}
              </span>
            </div>

            <div className="task-grid">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  isUpdatingStatus={updatingStatusId === task._id}
                  onStatusChange={handleStatusChange}
                  onEdit={openEditModal}
                  onDelete={openDeleteModal}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <TaskFormModal
        isOpen={isFormOpen}
        editingTask={editingTask}
        isSubmitting={isSubmitting}
        serverError={formError}
        onClose={closeFormModal}
        onSubmit={handleFormSubmit}
      />

      <DeleteConfirmModal
        task={taskToDelete}
        isDeleting={isDeleting}
        error={deleteError}
        onCancel={closeDeleteModal}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
