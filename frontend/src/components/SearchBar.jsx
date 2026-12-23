export default function SearchBar({ search, onSearch, priority, onPriority, sort, onSort, onExport, canExport }) {
  return (
    <div className="filters">
      <input
        type="search"
        aria-label="Search by title"
        placeholder="Search by title"
        value={search}
        onChange={(event) => onSearch(event.target.value)}
      />
      <select aria-label="Filter by priority" value={priority} onChange={(event) => onPriority(event.target.value)}>
        <option value="All">All priorities</option>
        <option value="Low">Low priority</option>
        <option value="Medium">Medium priority</option>
        <option value="High">High priority</option>
      </select>
      <select aria-label="Sort tasks" value={sort} onChange={(event) => onSort(event.target.value)}>
        <option value="due">Sort by due date</option>
        <option value="priority">Sort by priority</option>
        <option value="newest">Sort by newest</option>
      </select>
      <button disabled={!canExport} onClick={onExport}>Export to Excel</button>
    </div>
  );
}
