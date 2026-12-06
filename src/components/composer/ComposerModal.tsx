import { useEffect } from "react";
import CreatePost from "../../pages/create-post/CreatePost";

/** The full editor in a dialog. Closing keeps the draft (it autosaves). */
const ComposerModal = ({ onClose }: { onClose: () => void }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div className="composer-overlay" onMouseDown={onClose}>
      <div
        className="composer-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Write a post"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button type="button" className="composer-close" onClick={onClose} aria-label="Close">
          <i className="bi bi-x-lg"></i>
        </button>
        <CreatePost inModal onClose={onClose} />
      </div>
    </div>
  );
};

export default ComposerModal;
