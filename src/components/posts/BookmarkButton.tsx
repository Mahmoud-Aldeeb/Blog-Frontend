import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useBookmarks } from "./BookmarksContext";
import type { RootState } from "../../types";

interface BookmarkButtonProps {
  postId?: string;
  /** With text, as on the post page; the icon alone on a card. */
  withLabel?: boolean;
}

/** Saves a post to read again. Signed-out readers are sent to log in. */
const BookmarkButton = ({ postId, withLabel }: BookmarkButtonProps) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { isSaved, toggle } = useBookmarks();
  const navigate = useNavigate();
  if (!postId) return null;

  const saved = isSaved(postId);
  const label = saved ? "Saved" : "Save";

  return (
    <button
      type="button"
      className={`bookmark-btn${saved ? " is-saved" : ""}${withLabel ? " with-label" : ""}`}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved posts" : "Save this post"}
      title={saved ? "Remove from saved posts" : "Save to read later"}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!user) {
          navigate("/login");
          return;
        }
        toggle(postId);
      }}
    >
      <i className={`bi ${saved ? "bi-bookmark-fill" : "bi-bookmark"}`}></i>
      {withLabel && <span>{label}</span>}
    </button>
  );
};

export default BookmarkButton;
