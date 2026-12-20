// Single task card: shows details, completion toggle, edit and delete actions.
export default function TaskCard({
  task,
  busy,
  confirming,
  onToggle,
  onEdit,
  onDeleteClick,
  onCancelDelete,
  onDelete,
}) {
  const due = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
    : '';

  return (
    <article className={`task-card ${task.isCompleted ? 'completed' : ''}`}>
      <div className="task-top">
        <h3 className="task-title">{task.title}</h3>
        <span className={`pill ${task.isCompleted ? 'pill-done' : 'pill-pending'}`}>
          {task.isCompleted ? 'Completed' : 'Pending'}
        </span>
      </div>
      {task.description && <p className="task-desc">{task.description}</p>}
      {due && <p className="task-due">Due: {due}</p>}

      {confirming ? (
        <div className="confirm-box" role="dialog" aria-label="Confirm delete">
          <p>Delete this task?</p>
          <div className="task-actions">
            <button type="button" className="btn btn-danger" disabled={busy} onClick={onDelete}>
              {busy ? 'Deleting…' : 'Yes, delete'}
            </button>
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={onCancelDelete}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="task-actions">
          <button type="button" className="btn btn-small" disabled={busy} onClick={onToggle}>
            {task.isCompleted ? 'Mark pending' : 'Mark complete'}
          </button>
          <button type="button" className="btn btn-small btn-ghost" disabled={busy} onClick={onEdit}>
            Edit
          </button>
          <button type="button" className="btn btn-small btn-danger-ghost" disabled={busy} onClick={onDeleteClick}>
            Delete
          </button>
        </div>
      )}
    </article>
  );
}
