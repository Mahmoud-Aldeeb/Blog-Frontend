import type { AuthUser } from "./user";

/** What the Google sign-in thunk resolves to. */
export interface GoogleLoginResult {
  success: boolean;
  data?: AuthUser;
  error?: string;
}
