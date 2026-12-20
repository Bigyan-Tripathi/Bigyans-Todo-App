import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';
import Notification from '../components/Notification';
import Skeleton from '../components/Skeleton';
import TaskForm from '../components/TaskForm';
import TaskCard from '../components/TaskCard';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [notice, setNotice] = useState(null);

  const notify = (type, message) => setNotice({ type, message });

  // Notifications disappear automatically after a few seconds.
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  // Load the logged-in user's tasks from the database.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await api.get('/tasks');
        if (active) setTasks(data);
      } catch (err) {
        if (active) notify('error', getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const createTask = async (payload) => {
    setSaving(true);
    try {
      const { data } = await api.post('/tasks', payload);
      setTasks((prev) => [data.data, ...prev]);
      notify('success', data.message || 'Task created successfully');
      return true;
    } catch (err) {
      notify('error', getErrorMessage(err));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const updateTask = async (id, payload) => {
    setBusyId(id);
    try {
      const { data } = await api.patch(`/tasks/${id}`, payload);
      setTasks((prev) => prev.map((t) => (t._id === id ? data.data : t)));
      notify('success', data.message || 'Task updated successfully');
      return true;
    } catch (err) {
      notify('error', getErrorMessage(err));
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const deleteTask = async (id) => {
    setBusyId(id);
    try {
      const { data } = await api.delete(`/tasks/${id}`);
      // Remove from the UI only after the server confirmed the deletion.
      setTasks((prev) => prev.filter((t) => t._id !== id));
      setConfirmDelete(null);
      notify('success', data.message || 'Task deleted successfully');
    } catch (err) {
      notify('error', getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const saveEdit = async (payload) => {
    const ok = await updateTask(editing._id, payload);
    if (ok) setEditing(null);
    return ok;
  };

  const total = tasks.length;
  const completed = tasks.filter((t) => t.isCompleted).length;
  const pending = total - completed;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">Bigyan's To-Do App</div>
        <div className="topbar-right">
          <span className="hello">Hi, {user?.name}</span>
          <button type="button" className="btn btn-ghost-light" onClick={() => logout('You have been logged out')}>
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard">
        <Notification type={notice?.type} message={notice?.message} onClose={() => setNotice(null)} />

        <section className="stats" aria-label="Task statistics">
          <div className="stat-card">
            <span className="stat-label">Total tasks</span>
            <strong className="stat-value">{loading ? '–' : total}</strong>
          </div>
          <div className="stat-card stat-done">
            <span className="stat-label">Completed</span>
            <strong className="stat-value">{loading ? '–' : completed}</strong>
          </div>
          <div className="stat-card stat-pending">
            <span className="stat-label">Pending</span>
            <strong className="stat-value">{loading ? '–' : pending}</strong>
          </div>
        </section>

        <section className="panel" aria-labelledby="create-heading">
          <h2 id="create-heading">{editing ? 'Edit task' : 'Add a new task'}</h2>
          {editing ? (
            <TaskForm
              key={editing._id}
              initial={editing}
              submitLabel="Save changes"
              onSubmit={saveEdit}
              onCancel={() => setEditing(null)}
              busy={busyId === editing._id}
            />
          ) : (
            <TaskForm onSubmit={createTask} busy={saving} />
          )}
        </section>

        <section aria-labelledby="tasks-heading">
          <h2 id="tasks-heading">Your tasks</h2>
          {loading ? (
            <div className="task-grid">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <Skeleton key={n} />
              ))}
            </div>
          ) : tasks.length === 0 ? (
            <p className="empty">No tasks yet — add your first task above.</p>
          ) : (
            <div className="task-grid">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  busy={busyId === task._id}
                  confirming={confirmDelete === task._id}
                  onToggle={() => updateTask(task._id, { isCompleted: !task.isCompleted })}
                  onEdit={() => {
                    setEditing(task);
                    setConfirmDelete(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onDeleteClick={() => setConfirmDelete(task._id)}
                  onCancelDelete={() => setConfirmDelete(null)}
                  onDelete={() => deleteTask(task._id)}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
