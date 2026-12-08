import { authConfig, http } from "./http";
import type { NotificationsPage } from "../types";

export const fetchNotifications = async (page: number, token: string): Promise<NotificationsPage> => {
  const { data } = await http.get<NotificationsPage>(
    `/api/notifications?page=${page}`,
    authConfig(token)
  );
  return data;
};

export const fetchUnreadCount = async (token: string): Promise<number> => {
  const { data } = await http.get<{ unread: number }>(
    "/api/notifications/unread-count",
    authConfig(token)
  );
  return data.unread;
};

/** What the link in a comment email points at. Reads only: nothing changes yet. */
export const fetchUnsubscribeStatus = async (token: string): Promise<string> => {
  const { data } = await http.get<{ status: string }>(
    `/api/notifications/email-unsubscribe/${encodeURIComponent(token)}`
  );
  return data.status;
};

/** Turns comment emails off, once the reader has confirmed on the page. */
export const confirmUnsubscribe = async (token: string): Promise<string> => {
  const { data } = await http.post<{ status: string }>(
    `/api/notifications/email-unsubscribe/${encodeURIComponent(token)}`
  );
  return data.status;
};

export const markAllNotificationsRead = async (token: string): Promise<void> => {
  await http.put("/api/notifications/read-all", {}, authConfig(token));
};
