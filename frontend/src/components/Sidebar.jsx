// Navigation: each button shows the tasks with that status
export default function Sidebar({ counts, status, onStatus }) {
  const views = [
    { value: 'All', label: 'All tasks', count: counts.total },
    { value: 'Pending', label: 'Pending', count: counts.pending },
    { value: 'Overdue', label: 'Overdue', count: counts.overdue },
    { value: 'Done', label: 'Done', count: counts.done },
  ];
  return (
    <nav className="sidebar" aria-label="Filter by status">
      {views.map((view) => (
        <button key={view.value} aria-pressed={status === view.value} onClick={() => onStatus(view.value)}>
          <span>{view.label}</span>
          <span>{view.count}</span>
        </button>
      ))}
    </nav>
  );
}
