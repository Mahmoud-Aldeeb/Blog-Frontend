import "./update-post-modal.css";
import { toast } from "react-toastify";
import { useState } from "react";
import type { FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updatePost } from "../../redux/apiCalls/postApiCall";
import type { AppDispatch, Post, RootState } from "../../types";

interface UpdatePostModalProps {
  setUpdatePost: (value: boolean) => void;
  post: Post;
}

const UpdatePostModal = ({ setUpdatePost, post }: UpdatePostModalProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { categories } = useSelector((state: RootState) => state.category);
  const [title, setTitle] = useState(post.title);
  const [description, setDescription] = useState(post.description);
  const [category, setCategory] = useState(post.category);
  const [loading, setLoading] = useState(false);

  // From Submit Handler
  const formSubmitHandler = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!title.trim() || !description.trim() || !category) {
      return toast.error("Please fill all fields");
    }

    setLoading(true);
    try {
      if (!post?._id) return;
      dispatch(updatePost({ title, description, category }, post._id));
      setUpdatePost(false);
    } catch (error) {
      toast.error("Failed to update post");
    } finally {
      setLoading(false);
    }
  };

  // Handle close modal
  const handleCloseModal = () => {
    setUpdatePost(false);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-start justify-center overflow-y-auto bg-[rgba(23,24,26,0.45)] p-6 max-[820px]:items-end max-[820px]:p-0" onClick={handleCloseModal}>
      <div
        className="my-auto w-full max-w-[560px] max-h-[88vh] overflow-y-auto rounded-lg border border-solid border-line bg-surface p-6 shadow-[0_20px_60px_rgba(23,24,26,0.2)] max-[820px]:my-0 max-[820px]:max-h-[92vh] max-[820px]:max-w-none max-[820px]:rounded-b-none max-[820px]:rounded-t-[18px] max-[820px]:p-5"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="update-post-modal">
          <div className="modal-header">
            <div className="modal-header-content">
              <div className="modal-icon">
                <i className="bi bi-pencil-square"></i>
              </div>
              <div className="modal-title-section">
                <h2 className="modal-title">Edit Post</h2>
                <p className="modal-subtitle">Update your post information</p>
              </div>
            </div>

            <button className="modal-close-btn" onClick={handleCloseModal}>
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <form onSubmit={formSubmitHandler} className="update-post-form">
            {/* Title Input */}
            <div className="mb-4">
              <label className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden">
                <i className="bi bi-card-heading"></i>
                Post Title
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)]"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter post title"
                  required
                />
                <div className="input-decoration"></div>
              </div>
            </div>

            {/* Category Select */}
            <div className="mb-4">
              <label className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden">
                <i className="bi bi-tag"></i>
                Category
              </label>
              <div className="select-wrapper">
                <select
                  className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)]"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  <option value="" disabled>
                    Select a category
                  </option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat.title}>
                      {cat.title}
                    </option>
                  ))}
                </select>
                <div className="select-arrow">
                  <i className="bi bi-chevron-down"></i>
                </div>
              </div>
            </div>

            {/* Description Textarea */}
            <div className="mb-4">
              <label className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden">
                <i className="bi bi-card-text"></i>
                Description
              </label>
              <div className="textarea-wrapper">
                <textarea
                  className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)] min-h-[120px] resize-y leading-[1.6]"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write your post description..."
                  rows={6}
                  required
                />
                <div className="textarea-counter">
                  <span>{description.length}</span>/<span>2000</span>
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
                    Update Post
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

export default UpdatePostModal;
