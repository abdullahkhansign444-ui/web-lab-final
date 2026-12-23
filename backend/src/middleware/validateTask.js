// Checks the request body before it reaches the database.
const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['Pending', 'Done'];
const FIELDS = ['title', 'description', 'priority', 'dueDate', 'status'];

// Accepts only real calendar dates written as YYYY-MM-DD (2026-02-30 is rejected)
function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function checkField(field, value) {
  switch (field) {
    case 'title':
      if (typeof value !== 'string' || !value.trim()) return 'Title is required';
      if (value.trim().length > 100) return 'Title must be 100 characters or less';
      return null;
    case 'description':
      if (typeof value !== 'string' || !value.trim()) return 'Description is required';
      if (value.trim().length > 500) return 'Description must be 500 characters or less';
      return null;
    case 'priority':
      return PRIORITIES.includes(value) ? null : 'Priority must be Low, Medium or High';
    case 'dueDate':
      return isValidDate(value) ? null : 'Due date must be a valid date (YYYY-MM-DD)';
    case 'status':
      return STATUSES.includes(value) ? null : 'Status must be Pending or Done';
  }
}

// partial = true (PATCH): only the fields that were sent are checked
// partial = false (POST, PUT): every field is required
const validateTask = ({ partial }) => (req, res, next) => {
  const body = { ...req.body };
  if (req.method === 'POST' && body.status === undefined) body.status = 'Pending';

  const sent = FIELDS.filter((field) => body[field] !== undefined);
  if (partial && sent.length === 0) {
    return res.status(400).json({ message: 'Send at least one field to update' });
  }

  const errors = {};
  for (const field of partial ? sent : FIELDS) {
    const error = checkField(field, body[field]);
    if (error) errors[field] = error;
  }
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: Object.values(errors).join(', '), errors });
  }

  // Keep only known fields, without extra spaces
  req.task = Object.fromEntries(
    sent.map((field) => [field, body[field].trim()])
  );
  next();
};

module.exports = validateTask;
