const formatDate = (value) =>
  new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export default function TaskCard({ task, busy, onToggle, onEdit, onDelete }) {
  const done = task.status === 'Done';
  return (
    <li className={`card ${done ? 'done' : ''}`} aria-busy={busy}>
      <div className="card-top">
        <span className={`priority ${task.priority.toLowerCase()}`}>{task.priority} priority</span>
        <span className="status">{task.status}</span>
      </div>
      <h2>{task.title}</h2>
      <p className="description">{task.description}</p>
      <p className="due">Due {formatDate(task.dueDate)}</p>
      <div className="actions">
        <button className="toggle" disabled={busy} onClick={() => onToggle(task)}>
          {done ? 'Mark pending' : 'Mark done'}
        </button>
        <button disabled={busy} onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}>Edit</button>
        <button className="danger" disabled={busy} onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}>
          Delete
        </button>
      </div>
    </li>
  );
}
