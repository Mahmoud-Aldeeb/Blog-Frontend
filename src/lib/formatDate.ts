/** A date the API sent as a string, a Date, or nothing at all. */
type DateInput = string | number | Date | null | undefined;

/** "6 Dec 2026", or an empty string when there is no usable date. */
export const formatDate = (value: DateInput): string => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

/** The single letter an avatar shows when there is no photo. */
export const firstLetter = (name?: string | null): string =>
  (name || "?").charAt(0).toUpperCase();

/** Up to two initials for an avatar fallback. */
export const initialsOf = (name?: string | null): string =>
  (name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
