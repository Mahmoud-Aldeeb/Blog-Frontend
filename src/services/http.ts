import axios from "axios";

/**
 * One axios instance for the whole app. The base URL comes from the
 * environment (Vercel sets REACT_APP_API_URL); development falls back to the
 * local backend.
 */
export const http = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000",
});

/** Request config that carries a bearer token, when there is one. */
export const authConfig = (token?: string | null) =>
  token ? { headers: { Authorization: `Bearer ${token}` } } : { headers: {} };

/** Request config for a multipart upload made as a logged-in user. */
export const uploadConfig = (token?: string | null) => ({
  headers: {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    "Content-Type": "multipart/form-data",
  },
});
