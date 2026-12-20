// Status bar used for success and error messages (never crashes the app).
export default function Notification({ type, message, onClose }) {
  if (!message) return null;
  const kind = type === 'error' ? 'error' : 'success';
  return (
    <div className={`notice notice-${kind}`} role={kind === 'error' ? 'alert' : 'status'} aria-live="polite">
      <span>{message}</span>
      {onClose && (
        <button type="button" className="notice-close" onClick={onClose} aria-label="Dismiss notification">
          ×
        </button>
      )}
    </div>
  );
}
