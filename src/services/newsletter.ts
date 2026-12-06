import { http } from "./http";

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
