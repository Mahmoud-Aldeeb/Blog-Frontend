import { http } from "./http";

export const requestResetLink = async (email: string): Promise<string> => {
  const { data } = await http.post<{ message: string }>("/api/password/reset-password-link", {
    email,
  });
  return data.message;
};

/** Throws when the link is not valid any more. */
export const checkResetLink = async (userId: string, token: string): Promise<void> => {
  await http.get(`/api/password/reset-password/${userId}/${token}`);
};

export const submitNewPassword = async (
  password: string,
  link: { userId: string; token: string }
): Promise<string> => {
  const { data } = await http.post<{ message: string }>(
    `/api/password/reset-password/${link.userId}/${link.token}`,
    { password }
  );
  return data.message;
};
