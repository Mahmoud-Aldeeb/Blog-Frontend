import "./update-comment-modal.css";
import { toast } from "react-toastify";
import { useState } from "react";
import type { FormEvent } from "react";
import { useDispatch } from "react-redux";
import { updateComment } from "../../redux/apiCalls/commentApiCall";
import type { AppDispatch, Comment } from "../../types";

interface UpdateCommentModalProps {
  setUpdateComment: (value: boolean) => void;
  commentForUpdate: Comment | null;
}

const UpdateCommentModal = ({
  setUpdateComment,
  commentForUpdate,
}: UpdateCommentModalProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const [text, setText] = useState(commentForUpdate?.text ?? "");
  const [loading, setLoading] = useState(false);

  // Form Submit Handler
  const formSubmitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!text.trim()) {
      return toast.error("Please enter your comment");
    }
    if (!commentForUpdate) return;

    setLoading(true);
    try {
      dispatch(updateComment(commentForUpdate._id, { text }));

      // Close modal after success
      setUpdateComment(false);
    } catch (error) {
      toast.error("Failed to update comment");
    } finally {
      setLoading(false);
    }
  };

  // Handle close modal
  const handleCloseModal = () => {
    setUpdateComment(false);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-start justify-center overflow-y-auto bg-[rgba(23,24,26,0.45)] p-6 max-[820px]:items-end max-[820px]:p-0" onClick={handleCloseModal}>
      <div
        className="my-auto w-full max-w-[560px] max-h-[88vh] overflow-y-auto rounded-lg border border-solid border-line bg-surface p-6 shadow-[0_20px_60px_rgba(23,24,26,0.2)] max-[820px]:my-0 max-[820px]:max-h-[92vh] max-[820px]:max-w-none max-[820px]:rounded-b-none max-[820px]:rounded-t-[18px] max-[820px]:p-5"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="update-comment-modal">
          <div className="modal-header">
            <div className="modal-header-content">
              <div className="modal-icon">
                <i className="bi bi-chat-left-dots"></i>
              </div>
              <div className="modal-title-section">
                <h2 className="modal-title">Edit Comment</h2>
                <p className="modal-subtitle">Update your comment</p>
              </div>
            </div>

            <button className="modal-close-btn" onClick={handleCloseModal}>
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <form onSubmit={formSubmitHandler} className="update-comment-form">
            {/* Comment Input */}
            <div className="mb-4">
              <label className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden">
                <i className="bi bi-pencil"></i>
                Your Comment
              </label>
              <div className="textarea-wrapper">
                <textarea
                  className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)] min-h-[120px] resize-y leading-[1.6]"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Update your comment..."
                  rows={4}
                  required
                />
                <div className="textarea-counter">
                  <span>{text.length}</span>/<span>500</span>
                </div>
                <div className="textarea-decoration">
                  <div className="decoration-line"></div>
                </div>
              </div>
            </div>

            {/* Tips Section */}
            <div className="comment-tips">
              <div className="tips-title">
                <i className="bi bi-lightbulb"></i>
                Quick Tips
              </div>
              <div className="tips-list">
                <div className="tip-item">
                  <i className="bi bi-check-circle"></i>
                  <span>Be constructive and respectful</span>
                </div>
                <div className="tip-item">
                  <i className="bi bi-check-circle"></i>
                  <span>Keep it relevant to the post</span>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="form-actions">
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 h-[44px] px-5 rounded-pill border border-solid border-line bg-surface text-[15px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white"
                onClick={handleCloseModal}
                disabled={loading}
              >
                Cancel
              </button>
              <button type="submit" className="inline-flex h-11 items-center justify-center gap-2 rounded-pill border border-solid border-accent bg-accent px-[22px] text-[15px] font-semibold text-white transition-colors hover:border-accent-ink hover:bg-accent-ink active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50" disabled={loading}>
                {loading ? (
                  <>
                    <div className="loading-spinner"></div>
                    Updating...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-circle"></i>
                    Update Comment
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UpdateCommentModal;
