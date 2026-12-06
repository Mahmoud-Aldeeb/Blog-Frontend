import { useSelector } from "react-redux";
import { firstLetter } from "../../lib/formatDate";
import { useComposer } from "./ComposerContext";
import type { RootState } from "../../types";

/** The compact "what are you writing?" box. Anywhere on it opens the editor. */
const ComposerBox = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { openComposer } = useComposer();
  if (!user) return null;

  return (
    <div
      className="composer-box"
      role="button"
      tabIndex={0}
      onClick={openComposer}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openComposer();
        }
      }}
    >
      <span className="composer-avatar">
        {user.profilePhoto?.url ? (
          <img src={user.profilePhoto.url} alt={user.username} />
        ) : (
          firstLetter(user.username)
        )}
      </span>
      <span className="composer-prompt">Write something, {user.username}...</span>
      <span className="composer-image-btn" aria-label="Add an image">
        <i className="bi bi-image"></i>
      </span>
    </div>
  );
};

export default ComposerBox;
