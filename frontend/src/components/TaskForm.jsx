import { useState } from 'react';

// Accessible task form used for both creating a task and editing an existing one.
export default function TaskForm({ initial, submitLabel = 'Add Task', onSubmit, onCancel, busy }) {
  const [title, setTitle] = useState(initial?.title || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [dueDate, setDueDate] = useState(initial?.dueDate ? initial.dueDate.slice(0, 10) : '');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Title is required');
      return;
    }
    if (cleanTitle.length > 100) {
      setError('Title cannot be longer than 100 characters');
      return;
    }
    setError('');

    const ok = await onSubmit({
      title: cleanTitle,
      description: description.trim(),
      dueDate: dueDate ? new Date(`${dueDate}T12:00:00`).toISOString() : null,
    });

    // Clear the form after a successful create (the edit form closes itself).
    if (ok && !initial) {
      setTitle('');
      setDescription('');
      setDueDate('');
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="task-title">Title *</label>
        <input
          id="task-title"
          type="text"
          value={title}
          maxLength={100}
          placeholder="e.g. Finish Web Development assignment"
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>
      <div className="field">
        <label htmlFor="task-description">Description</label>
        <textarea
          id="task-description"
          rows="2"
          value={description}
          placeholder="Optional details"
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="task-due">Due date</label>
        <input id="task-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
