import { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FiBell, FiMenu, FiX } from "react-icons/fi";
import { logout } from "../../features/auth/authSlice";
import { fetchUnreadCount, resetNotifications } from "../../features/notifications/notificationSlice";
import NotificationBadge from "../notifications/NotificationBadge";
import NotificationDropdown from "../notifications/NotificationDropdown";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const dispatch = useDispatch();
  const { isAuthenticated, user, isLoading } = useSelector((state) => state.auth);
  const unreadCount = useSelector((state) => state.notifications.unreadCount);
  useEffect(() => { if (!isAuthenticated) { dispatch(resetNotifications()); return; } dispatch(fetchUnreadCount()); const timer = setInterval(() => dispatch(fetchUnreadCount()), 60000); return () => clearInterval(timer); }, [dispatch, isAuthenticated]);
  const close = () => setOpen(false);
  return <header className="navbar"><div className="nav-inner">
    <Link className="brand" to="/" onClick={close}><span>R</span> RecipeBox</Link>
    <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open}>{open ? <FiX /> : <FiMenu />}</button>
    <nav className={open ? "nav-links open" : "nav-links"}>
      <NavLink to="/" onClick={close}>Home</NavLink>
      <NavLink to="/recipes" onClick={close}>Explore</NavLink>
      {isAuthenticated ? <>
        <NavLink to="/feed" onClick={close}>Feed</NavLink>
        <NavLink to="/cookbooks" onClick={close}>Cookbooks</NavLink>
        <NavLink to="/meal-planner" onClick={close}>Meal Planner</NavLink>
        <NavLink to="/recipes/create" onClick={close}>Create Recipe</NavLink>
        <NavLink to="/recipes/my-recipes" onClick={close}>My Recipes</NavLink>
        <NavLink to="/profile" onClick={close}>Profile</NavLink>
        {user?.role === "admin" && <NavLink to="/admin" onClick={close}>Admin</NavLink>}
        <span className="notification-control"><button className="notification-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(!notificationsOpen)}><FiBell /><NotificationBadge count={unreadCount} /></button>{notificationsOpen && <NotificationDropdown onClose={() => setNotificationsOpen(false)} />}</span>
        <span className="nav-user">@{user?.username}</span>
        <button className="link-button" disabled={isLoading} onClick={() => { close(); dispatch(logout()); }}>Logout</button>
      </> : <><NavLink to="/login" onClick={close}>Login</NavLink><Link className="button small" to="/register" onClick={close}>Join RecipeBox</Link></>}
    </nav>
  </div></header>;
}
