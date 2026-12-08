import type { Comment, PostAuthor, ProfilePhoto } from "../types";

export interface CommentAuthor {
  id: string;
  name: string;
  photoUrl: string;
}

/**
 * Comments arrive in two shapes: on a post the `user` field can be the
 * populated user object, while the admin list stores the name and photo on the
 * comment itself. Read both here so the two lists agree.
 */
export const commentAuthor = (comment?: Comment | null): CommentAuthor => {
  if (!comment) return { id: "", name: "Someone", photoUrl: "" };

  const populated = typeof comment.user === "object" ? (comment.user as PostAuthor) : null;
  const storedPhoto = comment.profilePhoto as
    | string
    | ProfilePhoto
    | undefined;

  return {
    id: populated?._id || (typeof comment.user === "string" ? comment.user : ""),
    name: populated?.username || comment.username || "Someone",
    photoUrl:
      populated?.profilePhoto?.url ||
      (typeof storedPhoto === "string" ? storedPhoto : storedPhoto?.url) ||
      "",
  };
};
