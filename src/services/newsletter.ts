import { authConfig, http } from "./http";

export interface SubscriberCounts {
  pending: number;
  confirmed: number;
  unsubscribed: number;
}

export interface SubscriberRow {
  _id: string;
  email: string;
  status: "pending" | "confirmed" | "unsubscribed";
  createdAt: string;
  confirmedAt?: string | null;
}

export interface SubscriberPage {
  page: number;
  total: number;
  hasMore: boolean;
  counts: SubscriberCounts;
  subscribers: SubscriberRow[];
}

export interface SendRow {
  _id: string;
  subject: string;
  status: "queued" | "sending" | "sent" | "failed";
  total: number;
  sent: number;
  failed: number;
  createdAt: string;
  finishedAt?: string | null;
  post?: { _id: string; title: string } | string;
}

export const fetchSubscribers = async (page: number, token: string): Promise<SubscriberPage> => {
  const { data } = await http.get<SubscriberPage>(
    `/api/newsletter/subscribers?page=${page}`,
    authConfig(token)
  );
  return data;
};

export const fetchSends = async (token: string): Promise<SendRow[]> => {
  const { data } = await http.get<{ sends: SendRow[] }>("/api/newsletter/sends", authConfig(token));
  return data.sends;
};

export const queuePostForList = async (
  postId: string,
  token: string
): Promise<{ sendId: string; total: number }> => {
  const { data } = await http.post<{ sendId: string; total: number }>(
    `/api/newsletter/send/${postId}`,
    {},
    authConfig(token)
  );
  return data;
};

export const runSendBatch = async (
  sendId: string,
  token: string
): Promise<{ done: boolean; remaining: number; sent: number; failed: number }> => {
  const { data } = await http.post(
    `/api/newsletter/send/${sendId}/batch`,
    {},
    authConfig(token)
  );
  return data;
};

/** Asks for a confirmation link. The answer is the same for every address. */
export const subscribeToNewsletter = async (email: string): Promise<string> => {
  const { data } = await http.post<{ message: string }>("/api/newsletter/subscribe", { email });
  return data.message;
};

export const confirmSubscription = async (token: string): Promise<string> => {
  const { data } = await http.get<{ email: string; status: string }>(
    `/api/newsletter/confirm/${encodeURIComponent(token)}`
  );
  return data.email;
};

export const unsubscribeFromNewsletter = async (token: string): Promise<string> => {
  const { data } = await http.get<{ email: string; status: string }>(
    `/api/newsletter/unsubscribe/${encodeURIComponent(token)}`
  );
  return data.email;
};
