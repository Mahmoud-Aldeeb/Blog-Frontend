// Photos straight from a phone are 3-12 MB. Vercel rejects any request body
// over 4.5 MB before the backend runs, so the raw file never reaches the API.
// Every photo is therefore resized and re-encoded here, in the browser, before
// it is sent. A 12 MP photo becomes roughly 150-300 KB.

const MAX_DIMENSION = 1024;
const JPEG_QUALITY = 0.85;

const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/bmp",
];

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("The image could not be decoded"));
    };
    img.src = url;
  });
}

/**
 * Turn whatever the user picked into a small JPEG that the API can accept.
 * Throws an Error with a message that is safe to show to the user.
 */
export async function prepareProfilePhoto(file: File): Promise<File> {
  if (!file) throw new Error("Please choose a photo first.");

  if (file.type && !ACCEPTED_TYPES.includes(file.type.toLowerCase())) {
    throw new Error(
      "That file is not a photo we can use. Please choose a JPG, PNG or WebP image."
    );
  }

  let img: HTMLImageElement;
  try {
    img = await loadImage(file);
  } catch {
    throw new Error(
      "That photo could not be read. If it came from an iPhone, choose the JPEG version or a screenshot."
    );
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot process images.");
  // JPEG has no transparency, so flatten onto white instead of black.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(img, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY)
  );

  if (!blob) {
    throw new Error("That photo could not be processed. Please try another one.");
  }

  const baseName = (file.name || "profile-photo").replace(/\.[^.]+$/, "");
  return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
}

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

export function getErrorMessage(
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
