export default function StatsGrid({ stats, activeStatus, onSelectStatus }) {
  const cards = [
    {
      key: "All",
      label: "Total Tasks",
      value: stats.total,
      tone: "total"
    },
    {
      key: "Pending",
      label: "Pending",
      value: stats.pending,
      tone: "pending"
    },
    {
      key: "In Progress",
      label: "In Progress",
      value: stats.inProgress,
      tone: "progress"
    },
    {
      key: "Completed",
      label: "Completed",
      value: stats.completed,
      tone: "completed"
    }
  ];

  return (
    <section className="stats-grid" aria-label="Task statistics">
      {cards.map((card) => {
        const isActive = activeStatus === card.key;
        return (
          <button
            key={card.key}
            type="button"
            className={`stat-card stat-card--${card.tone}${isActive ? " is-active" : ""}`}
            onClick={() => onSelectStatus(card.key)}
            aria-pressed={isActive}
          >
            <span className="stat-card__label">{card.label}</span>
            <span className="stat-card__value">{card.value}</span>
          </button>
        );
      })}
    </section>
  );
}
