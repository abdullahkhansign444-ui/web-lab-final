import { dueText } from '../utils/dates.js';

export default function Header({ pendingCount, nextTask, ready, theme, onTheme, onAdd, children }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-top">
          <h1>Student Task Tracker</h1>
          <button className="ghost" onClick={onTheme}>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
        </div>
        <div className="header-main">
          {ready && (
            <div>
              <p className="pending" aria-live="polite">
                {pendingCount} pending {pendingCount === 1 ? 'task' : 'tasks'}
              </p>
              <p className="next">
                {nextTask ? `Next: ${nextTask.title} (${dueText(nextTask.dueDate).toLowerCase()})` : 'Nothing left to do right now.'}
              </p>
            </div>
          )}
          <button className="add" onClick={onAdd}>Add task</button>
        </div>
        {children}
      </div>
    </header>
  );
}
