export default function StatisticsCards({ counts }) {
  const cards = [
    { label: 'Total tasks', value: counts.total },
    { label: 'Pending tasks', value: counts.pending },
    { label: 'Completed tasks', value: counts.done },
  ];
  return (
    <dl className="stats">
      {cards.map((card) => (
        <div key={card.label}>
          <dt>{card.label}</dt>
          <dd>{card.value}</dd>
        </div>
      ))}
    </dl>
  );
}
