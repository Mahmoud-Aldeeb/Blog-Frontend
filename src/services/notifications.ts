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

export const markAllNotificationsRead = async (token: string): Promise<void> => {
  await http.put("/api/notifications/read-all", {}, authConfig(token));
};
