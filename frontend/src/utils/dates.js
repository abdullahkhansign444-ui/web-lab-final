// Dates are plain YYYY-MM-DD text, the same format the API uses, so they can be compared directly.
const toDate = (value) => new Date(`${value}T00:00:00`);

function toText(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export const today = () => toText(new Date());

export function addDays(value, days) {
  const date = toDate(value);
  date.setDate(date.getDate() + days);
  return toText(date);
}

export const daysUntil = (value) => Math.round((toDate(value) - toDate(today())) / 86400000);

export const formatDate = (value, options = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  toDate(value).toLocaleDateString('en-GB', options);

export function dueText(value) {
  const days = daysUntil(value);
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  if (days > 1) return `${days} days left`;
  return `${-days} ${days === -1 ? 'day' : 'days'} overdue`;
}

export const isOverdue = (task) => task.status === 'Pending' && task.dueDate < today();
