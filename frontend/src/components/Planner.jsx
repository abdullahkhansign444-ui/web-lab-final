import { addDays, formatDate, today } from '../utils/dates.js';

// The next 14 days. Each mark is one task due that day; choosing a day filters the list.
export default function Planner({ tasks, day, onDay }) {
  const start = today();
  const days = Array.from({ length: 14 }, (_, index) => addDays(start, index));
  return (
    <div className="planner" role="group" aria-label="Filter by due date, next 14 days">
      {days.map((date) => {
        const due = tasks.filter((task) => task.dueDate === date);
        const label = formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' });
        return (
          <button
            key={date}
            className={date === start ? 'day today' : 'day'}
            aria-pressed={day === date}
            aria-label={`${label}, ${due.length} ${due.length === 1 ? 'task' : 'tasks'}`}
            onClick={() => onDay(day === date ? '' : date)}
          >
            <span>{date === start ? 'Today' : formatDate(date, { weekday: 'short' })}</span>
            <strong>{Number(date.slice(8))}</strong>
            <span className="marks">
              {due.slice(0, 4).map((task) => (
                <i key={task.id} className={task.status === 'Done' ? 'done' : task.priority.toLowerCase()} />
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
