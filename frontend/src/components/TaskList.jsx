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
export default function TaskList({ tasks, grouped, busyIds, ...actions }) {
  const names = grouped ? ['Overdue', 'Today', 'Next 7 days', 'Later', 'Done'] : ['Tasks'];
  return names.map((name) => {
    const items = grouped ? tasks.filter((task) => groupName(task) === name) : tasks;
    if (items.length === 0) return null;
    return (
      <section key={name} className="group">
        <h2>{name}</h2>
        <ul className="list">
          {items.map((task) => (
            <TaskCard key={task.id} task={task} busy={busyIds.includes(task.id)} {...actions} />
          ))}
        </ul>
      </section>
    );
  });
}
