import { Link } from "react-router-dom";
import { useUnreadNotifications } from "../../hooks/useUnreadNotifications";

/** The bell in the header: a link to the list with the unread count on it. */
const NotificationBell = () => {
  const unread = useUnreadNotifications();
  const label = unread > 0 ? `Notifications, ${unread} unread` : "Notifications";

  return (
    <Link to="/notifications" className="bell" aria-label={label} title="Notifications">
      <i className="bi bi-bell"></i>
      {unread > 0 && <span className="bell-badge">{unread > 99 ? "99+" : unread}</span>}
    </Link>
  );
};

export default NotificationBell;
