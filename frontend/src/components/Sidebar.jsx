const PRIORITIES = ['High', 'Medium', 'Low'];

// Each button filters the list. A priority button that is pressed again shows every priority.
export default function Sidebar({ counts, status, onStatus, priority, onPriority, filtered, onClear }) {
  const views = [
    { value: 'All', label: 'All tasks', count: counts.total },
    { value: 'Today', label: 'Due today', count: counts.today },
    { value: 'Week', label: 'Next 7 days', count: counts.week },
    { value: 'Pending', label: 'Pending', count: counts.pending },
    { value: 'Overdue', label: 'Overdue', count: counts.overdue },
    { value: 'Done', label: 'Done', count: counts.done },
  ];
  return (
    <nav className="sidebar" aria-label="Filter tasks">
      <div className="views-list">
        {views.map((view) => (
          <button key={view.value} aria-pressed={status === view.value} onClick={() => onStatus(view.value)}>
            <span>{view.label}</span>
            <span>{view.count}</span>
          </button>
        ))}
      </div>
      <h2>Priority</h2>
      <div className="priority-list">
        {PRIORITIES.map((level) => (
          <button
            key={level}
            aria-pressed={priority === level}
            onClick={() => onPriority(priority === level ? 'All' : level)}
          >
            <span className={`priority ${level.toLowerCase()}`}>{level}</span>
            <span>{counts[level]}</span>
          </button>
        ))}
      </div>
      {filtered && <button className="clear" onClick={onClear}>Clear filters</button>}
    </nav>
  );
}
