// The row above the tasks: list or board view, Excel export and clearing finished tasks
export default function Toolbar({ view, onView, shown, total, doneCount, onExport, onDeleteDone }) {
  return (
    <div className="toolbar">
      <div className="views" role="group" aria-label="View">
        <button aria-pressed={view === 'list'} onClick={() => onView('list')}>List</button>
        <button aria-pressed={view === 'board'} onClick={() => onView('board')}>Board</button>
      </div>
      <p>Showing {shown} of {total}</p>
      <button disabled={shown === 0} onClick={onExport}>Export to Excel</button>
      <button className="danger" disabled={doneCount === 0} onClick={onDeleteDone}>Delete completed</button>
    </div>
  );
}
