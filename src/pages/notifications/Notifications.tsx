import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { formatDistanceToNow } from "date-fns";
import { firstLetter } from "../../lib/formatDate";
import {
  fetchNotifications,
  markAllNotificationsRead,
} from "../../services/notifications";
import { announceNotificationsChanged } from "../../hooks/useUnreadNotifications";
import type { AppNotification, RootState } from "../../types";

const wording = (n: AppNotification): string => {
  switch (n.type) {
    case "like_post":
      return "liked your post";
    case "like_comment":
      return "liked your comment on";
    case "comment":
      return "commented on your post";
    case "reply":
      return "replied to your comment on";
    case "mention":
      return "mentioned you in a comment on";
    default:
      return "started following you";
  }
};

/** The actor's photo, or their initial when the photo is missing or broken. */
const ActorAvatar = ({ actor }: { actor: AppNotification["actor"] }) => {
  const [broken, setBroken] = useState(false);
  const url = actor.profilePhoto?.url;
  return (
    <span className="notif-avatar">
      {url && !broken ? (
        <img src={url} alt="" onError={() => setBroken(true)} />
      ) : (
        firstLetter(actor.username)
      )}
    </span>
  );
};

const Notifications = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const token = user?.token;
  const [items, setItems] = useState<AppNotification[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  // Opening the page is what marks them read. The rows keep their unread
  // look for this visit, so the reader can still see what is new.
  useEffect(() => {
    if (!token) return;
    setLoading(true);
    fetchNotifications(1, token)
      .then((data) => {
        setItems(data.notifications);
        setHasMore(data.hasMore);
        setPage(1);
        if (data.unread > 0) {
          return markAllNotificationsRead(token).then(announceNotificationsChanged);
        }
      })
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, [token]);

  const more = () => {
    if (!token) return;
    fetchNotifications(page + 1, token)
      .then((data) => {
        setItems((prev) => [...prev, ...data.notifications]);
        setHasMore(data.hasMore);
        setPage(page + 1);
      })
      .catch(() => setFailed(true));
  };

  return (
    <div className="page-wrapper">
      <div className="notif-page">
        <h1 className="notif-title">Notifications</h1>

        {loading ? (
          <p className="notif-empty">Loading...</p>
        ) : failed && items.length === 0 ? (
          <p className="notif-empty">We could not load your notifications. Try again in a moment.</p>
        ) : items.length === 0 ? (
          <p className="notif-empty">
            Nothing yet. Likes, comments, replies and new followers show up here.
          </p>
        ) : (
          <ul className="notif-list">
            {items.map((n) => {
              const target = n.type === "follow" ? `/profile/${n.actor._id}` : `/posts/details/${n.postId}`;
              return (
                <li key={n._id} className={`notif-item${n.read ? "" : " is-unread"}`}>
                  <Link to={target} className="notif-link">
                    <ActorAvatar actor={n.actor} />
                    <span className="notif-body">
                      <span className="notif-text">
                        <strong>{n.actor.username}</strong> {wording(n)}
                        {n.postTitle && n.type !== "follow" && (
                          <>
                            {" "}
                            <em>{n.postTitle}</em>
                          </>
                        )}
                      </span>
                      {n.commentText && (n.type === "comment" || n.type === "reply") && (
                        <span className="notif-quote">{n.commentText}</span>
                      )}
                      <span className="notif-time">
                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                      </span>
                    </span>
                    {!n.read && <span className="notif-dot" aria-label="Unread"></span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {hasMore && (
          <button type="button" className="notif-more" onClick={more}>
            Show older
          </button>
        )}
      </div>
    </div>
  );
};

export default Notifications;
