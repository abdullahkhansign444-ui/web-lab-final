import TaskCard from './TaskCard.jsx';
import { daysUntil } from '../utils/dates.js';

function groupName(task) {
  if (task.status === 'Done') return 'Done';
  const days = daysUntil(task.dueDate);
  if (days < 0) return 'Overdue';
  if (days === 0) return 'Today';
  return days <= 7 ? 'Next 7 days' : 'Later';
}

// grouped = true splits the list under headings such as Today and Later
export default function TaskList({ tasks, hasTasks, grouped, busyId, onAdd, onClear, ...actions }) {
  if (tasks.length === 0) {
    return (
      <div className="notice">
        <p>{hasTasks ? 'No tasks match your search or filters.' : 'No tasks yet. Add your first task to get started.'}</p>
        <button onClick={hasTasks ? onClear : onAdd}>{hasTasks ? 'Clear filters' : 'Add task'}</button>
      </div>
    );
  }
  const names = grouped ? ['Overdue', 'Today', 'Next 7 days', 'Later', 'Done'] : ['Tasks'];
  return names.map((name) => {
    const items = grouped ? tasks.filter((task) => groupName(task) === name) : tasks;
    if (items.length === 0) return null;
    return (
      <section key={name} className="group">
        <h2>{name}</h2>
        <ul className="list">
          {items.map((task) => (
            <TaskCard key={task.id} task={task} busy={busyId === task.id} {...actions} />
          ))}
        </ul>
      </section>
    );
  });
}
