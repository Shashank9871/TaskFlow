import { TASK_PRIORITIES, TASK_STATUSES } from "../utils/taskHelpers";

export default function FilterBar({
  search,
  statusFilter,
  priorityFilter,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onResetFilters
}) {
  const hasActiveFilters =
    search.trim() !== "" || statusFilter !== "All" || priorityFilter !== "All";

  return (
    <section className="filter-bar" aria-label="Filter and search tasks">
      <div className="filter-bar__search">
        <label htmlFor="task-search" className="sr-only">
          Search tasks by title
        </label>
        <input
          id="task-search"
          type="search"
          className="input"
          placeholder="Search tasks by title..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="filter-bar__controls">
        <div className="filter-group">
          <label htmlFor="status-filter" className="filter-group__label">
            Status
          </label>
          <select
            id="status-filter"
            className="select"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="priority-filter" className="filter-group__label">
            Priority
          </label>
          <select
            id="priority-filter"
            className="select"
            value={priorityFilter}
            onChange={(e) => onPriorityChange(e.target.value)}
          >
            <option value="All">All Priorities</option>
            {TASK_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onResetFilters}
          >
            Clear filters
          </button>
        )}
      </div>
    </section>
  );
}
