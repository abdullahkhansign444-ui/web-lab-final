import { useEffect, useState } from 'react';
import * as api from '../services/api.js';
import { formatDate, isOverdue } from '../utils/dates.js';
import { exportCsv } from '../utils/exportCsv.js';
import Header from '../components/Header.jsx';
import Planner from '../components/Planner.jsx';
import Sidebar from '../components/Sidebar.jsx';
import StatisticsCards from '../components/StatisticsCards.jsx';
import SearchBar from '../components/SearchBar.jsx';
import TaskList from '../components/TaskList.jsx';
import TaskForm from '../components/TaskForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

const RANK = { High: 0, Medium: 1, Low: 2 };
const SORTS = {
  due: (a, b) => a.dueDate.localeCompare(b.dueDate) || RANK[a.priority] - RANK[b.priority],
  priority: (a, b) => RANK[a.priority] - RANK[b.priority] || a.dueDate.localeCompare(b.dueDate),
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
};

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [day, setDay] = useState(''); // '' = every day
  const [sort, setSort] = useState('due');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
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

  // Remembers the chosen colours for the next visit
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Hides the success message after 4 seconds
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(''), 4000);
    return () => clearTimeout(timer);
  }, [success]);

  const replaceTask = (updated) =>
    setTasks((current) => current.map((task) => (task.id === updated.id ? updated : task)));

  // Errors thrown here are shown inside the form
  async function saveTask(values) {
    if (formTask.id) {
      replaceTask(await api.updateTask(formTask.id, values));
      setSuccess('Changes saved');
    } else {
      const created = await api.createTask(values);
      setTasks((current) => [created, ...current]);
      setSuccess('Task added');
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
      setSuccess('Task deleted');
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusyId(null);
    }
  }

  function clearFilters() {
    setSearch('');
    setStatus('All');
    setPriority('All');
    setDay('');
  }

  // A new task starts with the day chosen in the planner
  const openNewTask = () => setFormTask(day ? { dueDate: day } : {});

  const pendingTasks = tasks.filter((task) => task.status === 'Pending').sort(SORTS.due);
  const pending = pendingTasks.length;
  const counts = {
    total: tasks.length,
    pending,
    overdue: tasks.filter(isOverdue).length,
    done: tasks.length - pending,
  };
  const ready = !loading && !loadError;
  const visibleTasks = tasks.filter(
    (task) =>
      (status === 'All' || (status === 'Overdue' ? isOverdue(task) : task.status === status)) &&
      (!day || task.dueDate === day) &&
      (priority === 'All' || task.priority === priority) &&
      task.title.toLowerCase().includes(search.trim().toLowerCase())
  ).sort(SORTS[sort]);

  return (
    <>
      <Header
        pendingCount={pending}
        nextTask={pendingTasks[0]}
        ready={ready}
        theme={theme}
        onTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        onAdd={openNewTask}
      >
        {ready && <Planner tasks={tasks} day={day} onDay={setDay} />}
      </Header>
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
        {ready && (
          <div className="layout">
            <Sidebar counts={counts} status={status} onStatus={setStatus} />
            <div>
              <StatisticsCards counts={counts} />
              <SearchBar
                search={search}
                onSearch={setSearch}
                priority={priority}
                onPriority={setPriority}
                sort={sort}
                onSort={setSort}
                canExport={visibleTasks.length > 0}
                onExport={() => exportCsv(visibleTasks)}
              />
              {day && (
                <p className="day-note">
                  Tasks due on {formatDate(day)}
                  <button className="link" onClick={() => setDay('')}>Show every day</button>
                </p>
              )}
              <TaskList
                tasks={visibleTasks}
                hasTasks={tasks.length > 0}
                grouped={sort === 'due'}
                busyId={busyId}
                onAdd={openNewTask}
                onClear={clearFilters}
                onToggle={toggleStatus}
                onEdit={setFormTask}
                onDelete={setTaskToDelete}
              />
            </div>
          </div>
        )}
      </main>
      <div className="toast" role="status">{success}</div>
      {formTask && <TaskForm task={formTask} onSave={saveTask} onClose={() => setFormTask(null)} />}
      {taskToDelete && (
        <ConfirmDialog task={taskToDelete} onConfirm={confirmDelete} onCancel={() => setTaskToDelete(null)} />
      )}
    </>
  );
}
