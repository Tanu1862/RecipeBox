export default function StatusBadge({value}){return <span className={`admin-status ${String(value).toLowerCase()}`}>{String(value)}</span>}
