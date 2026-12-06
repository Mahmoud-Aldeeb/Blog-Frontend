import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { fetchUnreadCount } from "../services/notifications";
import type { RootState } from "../types";

const CHANGED = "notifications-changed";
const POLL_MS = 60_000;

/** Tell every badge to ask again, e.g. after the list marked things read. */
export const announceNotificationsChanged = () => window.dispatchEvent(new Event(CHANGED));

/**
 * The unread count for the bell: asked on mount, once a minute while the tab
 * is visible, and again when something announces a change.
 */
export const useUnreadNotifications = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const token = user?.token;
  const [unread, setUnread] = useState(0);

  const refresh = useCallback(() => {
    if (!token) return;
    fetchUnreadCount(token)
      .then(setUnread)
      .catch(() => undefined);
  }, [token]);

  useEffect(() => {
    if (!token) {
      setUnread(0);
      return;
    }
    refresh();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, POLL_MS);
    window.addEventListener(CHANGED, refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(CHANGED, refresh);
    };
  }, [token, refresh]);

  return unread;
};
