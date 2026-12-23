export default function StatisticsCards({ counts }) {
  const cards = [
    { label: 'Total', value: counts.total },
    { label: 'Pending', value: counts.pending },
    { label: 'Overdue', value: counts.overdue, late: counts.overdue > 0 },
    { label: 'Completed', value: counts.done },
  ];
  const percent = counts.total ? Math.round((counts.done / counts.total) * 100) : 0;
  return (
    <section className="stats" aria-label="Statistics">
      <dl>
        {cards.map((card) => (
          <div key={card.label} className={card.late ? 'late' : undefined}>
            <dt>{card.label}</dt>
            <dd>{card.value}</dd>
          </div>
        ))}
      </dl>
      <div className="progress">
        <label htmlFor="progress">{percent}% complete</label>
        <progress id="progress" max="100" value={percent} />
      </div>
    </section>
  );
}
