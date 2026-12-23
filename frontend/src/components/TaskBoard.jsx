import { useState } from 'react';
import TaskCard from './TaskCard.jsx';

// Two columns. A card can be dragged to the other column, or moved with its "Mark done" button.
export default function TaskBoard({ tasks, busyIds, onMove, ...actions }) {
  const [over, setOver] = useState(''); // the column a card is being dragged over
  return (
    <div className="board">
      {['Pending', 'Done'].map((status) => {
        const items = tasks.filter((task) => task.status === status);
        return (
          <section
            key={status}
            className={over === status ? 'column over' : 'column'}
            onDragOver={(event) => { event.preventDefault(); setOver(status); }}
            onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOver(''); }}
            onDrop={(event) => {
              event.preventDefault();
              setOver('');
              onMove(event.dataTransfer.getData('text/plain'), status);
            }}
          >
            <h2>{status} <span>{items.length}</span></h2>
            <ul>
              {items.map((task) => (
                <TaskCard key={task.id} task={task} busy={busyIds.includes(task.id)} draggable {...actions} />
              ))}
            </ul>
            {items.length === 0 && <p className="empty">Drop a task here</p>}
          </section>
        );
      })}
    </div>
  );
}
