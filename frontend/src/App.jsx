import { useEffect, useState } from 'react';
import * as api from './api.js';
import Header from './components/Header.jsx';
import Filters from './components/Filters.jsx';
import TaskList from './components/TaskList.jsx';
import TaskForm from './components/TaskForm.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [formTask, setFormTask] = useState(null); // null = closed, {} = new task, task = edit
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [busyId, setBusyId] = useState(null);

  async function loadTasks() {
    setLoading(true);
    setLoadError('');
    try {
      setTasks(await api.getTasks());
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }

  // Runs once, when the page first opens
  useEffect(() => {
    loadTasks();
  }, []);

  const replaceTask = (updated) =>
    setTasks((current) => current.map((task) => (task.id === updated.id ? updated : task)));

  // Errors thrown here are shown inside the form
  async function saveTask(values) {
    if (formTask.id) {
      replaceTask(await api.updateTask(formTask.id, values));
    } else {
      const created = await api.createTask(values);
      setTasks((current) => [created, ...current]);
    }
    setFormTask(null);
  }

  async function toggleStatus(task) {
    setBusyId(task.id);
    setActionError('');
    try {
      replaceTask(await api.setTaskStatus(task.id, task.status === 'Done' ? 'Pending' : 'Done'));
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    const { id } = taskToDelete;
    setTaskToDelete(null);
    setBusyId(id);
    setActionError('');
    try {
      await api.deleteTask(id);
      setTasks((current) => current.filter((task) => task.id !== id));
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusyId(null);
    }
  }

  const pendingCount = tasks.filter((task) => task.status === 'Pending').length;
  const visibleTasks = tasks.filter(
    (task) =>
      (status === 'All' || task.status === status) &&
      task.title.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <>
      <Header pendingCount={pendingCount} ready={!loading && !loadError} onAdd={() => setFormTask({})} />
      <main className="page">
        {actionError && (
          <p className="alert" role="alert">
            {actionError}
            <button className="link" onClick={() => setActionError('')}>Dismiss</button>
          </p>
        )}
        {loading && <p className="notice" role="status">Loading…</p>}
        {!loading && loadError && (
          <div className="notice" role="alert">
            <h2>Your tasks could not be loaded</h2>
            <p>{loadError}</p>
            <button className="primary" onClick={loadTasks}>Try again</button>
          </div>
        )}
        {!loading && !loadError && (
          <>
            <Filters search={search} onSearch={setSearch} status={status} onStatus={setStatus} />
            <TaskList
              tasks={visibleTasks}
              hasTasks={tasks.length > 0}
              busyId={busyId}
              onToggle={toggleStatus}
              onEdit={setFormTask}
              onDelete={setTaskToDelete}
            />
          </>
        )}
      </main>
      {formTask && <TaskForm task={formTask} onSave={saveTask} onClose={() => setFormTask(null)} />}
      {taskToDelete && (
        <ConfirmDialog task={taskToDelete} onConfirm={confirmDelete} onCancel={() => setTaskToDelete(null)} />
      )}
    </>
  );
}
