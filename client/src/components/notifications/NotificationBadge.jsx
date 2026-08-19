export default function NotificationBadge({count}){return count>0?<span className="notification-badge">{count>99?"99+":count}</span>:null}
