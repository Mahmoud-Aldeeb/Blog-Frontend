import { authConfig, http } from "./http";
import type { AuthUser, GoogleLoginResult } from "../types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export const login = async (payload: LoginPayload): Promise<AuthUser> => {
  const { data } = await http.post<AuthUser>("/api/auth/login", payload);
  return data;
};

export const register = async (payload: RegisterPayload): Promise<string> => {
  const { data } = await http.post<{ message: string }>("/api/auth/register", payload);
  return data.message;
};

export const verifyEmail = async (userId: string, token: string): Promise<void> => {
  await http.get(`/api/auth/${userId}/verify/${token}`);
};

export const googleLogin = async (googleToken: string): Promise<AuthUser & { message?: string }> => {
  const { data } = await http.post<AuthUser & { message?: string }>("/api/auth/google", {
    googleToken,
  });
  return data;
};

export type { GoogleLoginResult };
export { authConfig };
