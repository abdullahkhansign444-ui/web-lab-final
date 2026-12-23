import TaskCard from './TaskCard.jsx';

export default function TaskList({ tasks, hasTasks, busyId, ...actions }) {
  if (tasks.length === 0) {
    return (
      <p className="notice">
        {hasTasks ? 'No tasks match your search or filter.' : 'No tasks yet. Add your first task to get started.'}
      </p>
    );
  }
  return (
    <ul className="list">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} busy={busyId === task.id} {...actions} />
      ))}
    </ul>
  );
}
