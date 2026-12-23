import { useState } from 'react';
import Modal from './Modal.jsx';
import { addDays, today } from '../utils/dates.js';

const EMPTY = { title: '', description: '', priority: 'Medium', dueDate: '', status: 'Pending' };

function validate(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = 'Enter a title';
  else if (values.title.trim().length > 100) errors.title = 'Use 100 characters or less';
  if (!values.description.trim()) errors.description = 'Enter a description';
  else if (values.description.trim().length > 500) errors.description = 'Use 500 characters or less';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.dueDate)) errors.dueDate = 'Choose a valid due date';
  return errors;
}

export default function TaskForm({ task, onSave, onClose }) {
  const isEdit = Boolean(task.id);
  const [values, setValues] = useState({
    title: task.title ?? EMPTY.title,
    description: task.description ?? EMPTY.description,
    priority: task.priority ?? EMPTY.priority,
    dueDate: task.dueDate ?? EMPTY.dueDate,
    status: task.status ?? EMPTY.status,
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  const change = (event) => setField(event.target.name, event.target.value);

  function setField(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function submit(event) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return; // nothing is sent to the API
    setSaving(true);
    setServerError('');
    try {
      await onSave(values);
    } catch (error) {
      setServerError(error.message);
      setSaving(false);
    }
  }

  const field = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: change,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });
  const errorText = (name) => errors[name] && <p className="field-error" id={`${name}-error`}>{errors[name]}</p>;

  return (
    <Modal title={isEdit ? 'Edit task' : 'Add task'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {serverError && <p className="alert" role="alert">{serverError}</p>}
        <label htmlFor="title">Title <span className="count">{values.title.trim().length}/100</span></label>
        <input {...field('title')} />
        {errorText('title')}
        <label htmlFor="description">Description <span className="count">{values.description.trim().length}/500</span></label>
        <textarea rows="3" {...field('description')} />
        {errorText('description')}
        <div className="row">
          <div>
            <label htmlFor="priority">Priority</label>
            <select {...field('priority')}>
              <option>Low</option><option>Medium</option><option>High</option>
            </select>
          </div>
          <div>
            <label htmlFor="status">Status</label>
            <select {...field('status')}>
              <option>Pending</option><option>Done</option>
            </select>
          </div>
          <div>
            <label htmlFor="dueDate">Due date</label>
            <input type="date" {...field('dueDate')} />
            {errorText('dueDate')}
          </div>
        </div>
        <div className="quick-dates" role="group" aria-label="Quick due dates">
          {[['Today', 0], ['Tomorrow', 1], ['In a week', 7]].map(([label, days]) => (
            <button key={label} type="button" onClick={() => setField('dueDate', addDays(today(), days))}>{label}</button>
          ))}
        </div>
        <div className="actions end">
          <button type="button" onClick={onClose}>Cancel</button>
          <button className="primary" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
