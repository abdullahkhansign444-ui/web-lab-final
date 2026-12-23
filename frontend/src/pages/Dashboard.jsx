import { useEffect, useState } from 'react';
import * as api from '../services/api.js';
import { daysUntil, formatDate, isOverdue } from '../utils/dates.js';
import { exportCsv } from '../utils/exportCsv.js';
import Header from '../components/Header.jsx';
import Planner from '../components/Planner.jsx';
import Sidebar from '../components/Sidebar.jsx';
import FocusTimer from '../components/FocusTimer.jsx';
import StatisticsCards from '../components/StatisticsCards.jsx';
import SearchBar from '../components/SearchBar.jsx';
import Toolbar from '../components/Toolbar.jsx';
import TaskList from '../components/TaskList.jsx';
import TaskBoard from '../components/TaskBoard.jsx';
import TaskForm from '../components/TaskForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

const RANK = { High: 0, Medium: 1, Low: 2 };
const SORTS = {
  due: (a, b) => a.dueDate.localeCompare(b.dueDate) || RANK[a.priority] - RANK[b.priority],
  priority: (a, b) => RANK[a.priority] - RANK[b.priority] || a.dueDate.localeCompare(b.dueDate),
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
};

// What each sidebar button shows
const VIEWS = {
  All: () => true,
  Today: (task) => task.status === 'Pending' && daysUntil(task.dueDate) === 0,
  Week: (task) => task.status === 'Pending' && daysUntil(task.dueDate) >= 1 && daysUntil(task.dueDate) <= 7,
  Pending: (task) => task.status === 'Pending',
  Overdue: isOverdue,
  Done: (task) => task.status === 'Done',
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
  const [theme, setTheme] = useState(document.documentElement.dataset.theme); // set in index.html
  const [view, setView] = useState(() => localStorage.getItem('view') || 'list');
  const [formTask, setFormTask] = useState(null); // null = closed, {} = new task, task = edit
  const [tasksToDelete, setTasksToDelete] = useState([]); // waiting for confirmation
  const [busyIds, setBusyIds] = useState([]); // tasks being changed right now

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

  // Remembers the choice for the next visit
  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem('chosen-theme', next);
  }

  useEffect(() => {
    localStorage.setItem('view', view);
  }, [view]);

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
    setBusyIds([task.id]);
    setActionError('');
    try {
      replaceTask(await api.setTaskStatus(task.id, task.status === 'Done' ? 'Pending' : 'Done'));
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusyIds([]);
    }
  }

  // Called when a card is dropped on a board column
  function moveTask(id, newStatus) {
    const task = tasks.find((item) => item.id === id);
    if (task && task.status !== newStatus) toggleStatus(task);
  }

  // Deletes one task or all completed tasks. Tasks that fail to delete stay in the list.
  async function confirmDelete() {
    const ids = tasksToDelete.map((task) => task.id);
    setTasksToDelete([]);
    setBusyIds(ids);
    setActionError('');
    const results = await Promise.allSettled(ids.map((id) => api.deleteTask(id)));
    const deleted = ids.filter((id, index) => results[index].status === 'fulfilled');
    const failed = results.find((result) => result.status === 'rejected');
    setTasks((current) => current.filter((task) => !deleted.includes(task.id)));
    if (deleted.length > 0) setSuccess(deleted.length === 1 ? 'Task deleted' : `${deleted.length} tasks deleted`);
    if (failed) setActionError(failed.reason.message);
    setBusyIds([]);
  }

  // Opens the add form with the same details. The due date is left empty on purpose.
  const copyTask = ({ title, description, priority: level }) =>
    setFormTask({ title, description, priority: level });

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
  const count = (test) => tasks.filter(test).length;
  const counts = {
    total: tasks.length,
    pending,
    today: count(VIEWS.Today),
    week: count(VIEWS.Week),
    overdue: count(VIEWS.Overdue),
    done: tasks.length - pending,
    High: count((task) => task.priority === 'High'),
    Medium: count((task) => task.priority === 'Medium'),
    Low: count((task) => task.priority === 'Low'),
  };
  const ready = !loading && !loadError;
  const doneTasks = tasks.filter((task) => task.status === 'Done');
  const words = search.trim().toLowerCase();
  const visibleTasks = tasks.filter(
    (task) =>
      VIEWS[status](task) &&
      (!day || task.dueDate === day) &&
      (priority === 'All' || task.priority === priority) &&
      `${task.title}\n${task.description}`.toLowerCase().includes(words)
  ).sort(SORTS[sort]);

  // Keyboard shortcuts: N adds a task, / moves to the search box
  useEffect(() => {
    function onKey(event) {
      const typing = event.target.closest('input, select, textarea, dialog');
      if (!ready || typing || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'n' || event.key === 'N') {
        event.preventDefault();
        openNewTask();
      } else if (event.key === '/') {
        event.preventDefault();
        document.getElementById('search').focus();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const taskProps = {
    tasks: visibleTasks,
    busyIds,
    onToggle: toggleStatus,
    onEdit: setFormTask,
    onCopy: copyTask,
    onDelete: (task) => setTasksToDelete([task]),
  };

  return (
    <>
      <Header
        pendingCount={pending}
        nextTask={pendingTasks[0]}
        ready={ready}
        theme={theme}
        onTheme={toggleTheme}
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
            <aside>
              <Sidebar
                counts={counts}
                status={status}
                onStatus={setStatus}
                priority={priority}
                onPriority={setPriority}
                filtered={status !== 'All' || priority !== 'All' || day !== '' || words !== ''}
                onClear={clearFilters}
              />
              <FocusTimer tasks={pendingTasks} />
            </aside>
            <div>
              <StatisticsCards counts={counts} />
              <SearchBar
                search={search}
                onSearch={setSearch}
                priority={priority}
                onPriority={setPriority}
                sort={sort}
                onSort={setSort}
              />
              <Toolbar
                view={view}
                onView={setView}
                shown={visibleTasks.length}
                total={tasks.length}
                doneCount={doneTasks.length}
                onExport={() => exportCsv(visibleTasks)}
                onDeleteDone={() => setTasksToDelete(doneTasks)}
              />
              {day && (
                <p className="day-note">
                  Tasks due on {formatDate(day)}
                  <button className="link" onClick={() => setDay('')}>Show every day</button>
                </p>
              )}
              {visibleTasks.length === 0 && (
                <div className="notice">
                  <p>{tasks.length ? 'No tasks match your search or filters.' : 'No tasks yet. Add your first task to get started.'}</p>
                  <button onClick={tasks.length ? clearFilters : openNewTask}>{tasks.length ? 'Clear filters' : 'Add task'}</button>
                </div>
              )}
              {visibleTasks.length > 0 && view === 'list' && <TaskList {...taskProps} grouped={sort === 'due'} />}
              {visibleTasks.length > 0 && view === 'board' && <TaskBoard {...taskProps} onMove={moveTask} />}
              <p className="hint">Keyboard: press N to add a task, or / to search.</p>
            </div>
          </div>
        )}
      </main>
      <div className="toast" role="status">{success}</div>
      {formTask && <TaskForm task={formTask} onSave={saveTask} onClose={() => setFormTask(null)} />}
      {tasksToDelete.length > 0 && (
        <ConfirmDialog tasks={tasksToDelete} onConfirm={confirmDelete} onCancel={() => setTasksToDelete([])} />
      )}
    </>
  );
}
