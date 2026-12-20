// Loading placeholder card shown while tasks are being fetched.
export default function Skeleton() {
  return (
    <div className="task-card skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-title" />
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-line short" />
      <div className="skeleton skeleton-btn" />
    </div>
  );
}
