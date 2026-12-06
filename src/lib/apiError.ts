import axios from "axios";

/** The message the API sent with a failed request, or the fallback. */
export const apiErrorMessage = (error: unknown, fallback = ""): string => {
  if (axios.isAxiosError(error)) {
    const body = error.response?.data as { message?: string } | undefined;
    return body?.message ?? fallback;
  }
  return fallback;
};
