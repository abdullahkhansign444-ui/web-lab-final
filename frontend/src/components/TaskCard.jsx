import { dueText, formatDate, isOverdue } from '../utils/dates.js';

export default function TaskCard({ task, busy, draggable, onToggle, onEdit, onCopy, onDelete }) {
  const done = task.status === 'Done';
  return (
    <li
      className={done ? 'card done' : 'card'}
      aria-busy={busy}
      draggable={draggable && !busy}
      onDragStart={draggable ? (event) => event.dataTransfer.setData('text/plain', task.id) : undefined}
    >
      <div className="card-text">
        <h3>{task.title}</h3>
        <p className="description">{task.description}</p>
        <p className="meta">
          <span className={`priority ${task.priority.toLowerCase()}`}>{task.priority} priority</span>
          <span className={isOverdue(task) ? 'late' : undefined}>
            {done ? 'Done' : dueText(task.dueDate)}
          </span>
          <span>{formatDate(task.dueDate)}</span>
        </p>
      </div>
      <div className="actions">
        <button className="toggle" disabled={busy} onClick={() => onToggle(task)}>
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <circle cx="10" cy="10" r="8" />
            {done && <path d="M6.2 10.3l2.6 2.6 5-5.4" />}
          </svg>
          {done ? 'Mark pending' : 'Mark done'}
        </button>
        <button disabled={busy} onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}>Edit</button>
        <button disabled={busy} onClick={() => onCopy(task)} aria-label={`Copy ${task.title}`}>Copy</button>
        <button className="danger" disabled={busy} onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}>
          Delete
        </button>
      </div>
    </li>
  );
}
