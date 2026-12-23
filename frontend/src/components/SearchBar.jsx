export default function SearchBar({ search, onSearch, priority, onPriority }) {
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
    </div>
  );
}
