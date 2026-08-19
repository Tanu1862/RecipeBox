export default function EmptyState({ title = "Nothing here yet", message = "Check back soon." }) {
  return <div className="empty-state"><h2>{title}</h2><p>{message}</p></div>;
}
