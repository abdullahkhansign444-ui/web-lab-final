const OPTIONS = ['All', 'Pending', 'Done'];

export default function Filters({ search, onSearch, status, onStatus }) {
  return (
    <div className="filters">
      <input
        type="search"
        aria-label="Search by title"
        placeholder="Search by title"
        value={search}
        onChange={(event) => onSearch(event.target.value)}
      />
      <div className="segments" role="group" aria-label="Filter by status">
        {OPTIONS.map((option) => (
          <button key={option} aria-pressed={status === option} onClick={() => onStatus(option)}>
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
