export default function Header({ pendingCount, ready, onAdd }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div>
          <h1>Student Task Tracker</h1>
          {ready && (
            <p className="pending" aria-live="polite">
              <strong>{pendingCount}</strong> pending {pendingCount === 1 ? 'task' : 'tasks'}
            </p>
          )}
        </div>
        <button className="primary" onClick={onAdd}>Add task</button>
      </div>
    </header>
  );
}
