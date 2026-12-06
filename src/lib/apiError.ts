import axios from "axios";

/** The message the API sent with a failed request, or the fallback. */
export const apiErrorMessage = (error: unknown, fallback = ""): string => {
  if (axios.isAxiosError(error)) {
    const body = error.response?.data as { message?: string } | undefined;
    return body?.message ?? fallback;
  }
  return fallback;
};

/**
 * Read a message a person can understand out of any axios failure.
 * Vercel answers oversized uploads with plain text, and a blocked request has
 * no response at all, so `error.response.data.message` alone shows nothing.
 */
interface UploadErrorResponse {
  status: number;
  data?: unknown;
}

interface UploadError {
  response?: UploadErrorResponse;
  code?: string;
  message?: string;
}

export function uploadErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  const uploadError = error as UploadError | undefined;

  if (uploadError && uploadError.response) {
    const { status, data } = uploadError.response;

    if (
      data &&
      typeof data === "object" &&
      typeof (data as { message?: unknown }).message === "string" &&
      (data as { message: string }).message.trim()
    ) {
      return (data as { message: string }).message;
    }
    if (typeof data === "string" && data.trim()) {
      return data.trim().split("\n")[0];
    }
    if (status === 413) return "That photo is too large to upload. Try a smaller one.";
    if (status === 401) return "Your session has expired. Please log in again.";
    return `Upload failed (error ${status}). Please try again.`;
  }

  if (uploadError && uploadError.code === "ECONNABORTED") {
    return "The upload timed out. Check your connection and try again.";
  }
  if (uploadError && uploadError.message) return uploadError.message;

  return fallback;
}
