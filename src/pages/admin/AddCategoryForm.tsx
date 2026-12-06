import { toast } from "react-toastify";
import { useState } from "react";
import { createCategory } from "../../redux/apiCalls/categoryApiCall";
import "./AddCategoryForm.css";
import { useDispatch } from "react-redux";
import type { FormEvent, MouseEvent } from "react";
import type { AppDispatch } from "../../types";

interface AddCategoryFormProps {
  onCategoryAdded?: (category: { title: string }) => void;
  onClose?: () => void;
}

const AddCategoryForm = ({
  onCategoryAdded,
  onClose,
}: AddCategoryFormProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const [title, setTitle] = useState("");
  // const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // From Submit Handler
  const formSubmitHandler = async (
    e: FormEvent<HTMLFormElement> | MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    if (title.trim() === "") {
      return toast.error("Category Title is required");
    }

    setIsLoading(true);
    try {
      dispatch(createCategory({ title }));

      toast.success("Category created successfully!");
      setTitle("");

      // إذا كانت هناك دالة callback، استدعها
      if (onCategoryAdded) {
        onCategoryAdded({ title: title.trim() });
      }

      // إغلاق الفورم
      if (onClose) {
        onClose();
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create category"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-start justify-center overflow-y-auto bg-[rgba(23,24,26,0.45)] p-6 max-[820px]:items-end max-[820px]:p-0" onClick={onClose}>
      <div
        className="my-auto w-full max-w-[560px] max-h-[88vh] overflow-y-auto rounded-lg border border-solid border-line bg-surface p-6 shadow-[0_20px_60px_rgba(23,24,26,0.2)] max-[820px]:my-0 max-[820px]:max-h-[92vh] max-[820px]:max-w-none max-[820px]:rounded-b-none max-[820px]:rounded-t-[18px] max-[820px]:p-5"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title">
            <i className="bi bi-plus-circle"></i>
            Add New Category
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="add-category-form">
          <div className="form-section">
            {/* Section 1: Basic Information فقط */}
            <div className="section-header">
              <i className="bi bi-info-circle"></i>
              <h3>Category Information</h3>
            </div>

            <div className="mb-4">
              <label htmlFor="title" className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden">
                <i className="bi bi-tag"></i>
                Category Title *
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                type="text"
                id="title"
                placeholder="Enter category title (e.g., Technology, Sports)"
                className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)]"
                disabled={isLoading}
                required
                autoFocus
              />
              <div className="char-count">{title.length}/50 characters</div>
            </div>

            {/* <div className="mb-4">
                <label htmlFor="description" className="block mb-[7px] text-[13px] font-semibold text-body tracking-[0.01em] [&_i]:hidden">
                  <i className="bi bi-text-paragraph"></i>
                  Description (Optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  id="description"
                  placeholder="Add a brief description for this category..."
                  className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)] min-h-[120px] resize-y leading-[1.6]"
                  disabled={isLoading}
                  rows="4"
                />
                <div className="char-count">
                  {description.length}/200 characters
                </div>
              </div> */}

            <div className="mb-4">
              <div className="password-note">
                <i className="bi bi-info-circle"></i>
                <span>
                  <strong>Note:</strong> Categories help organize your content.
                  Choose a clear, descriptive name.
                </span>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 h-[44px] px-5 rounded-pill border border-solid border-line bg-surface text-[15px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white"
              onClick={onClose}
              disabled={isLoading}
            >
              <i className="bi bi-x-circle"></i>
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 h-[44px] px-5 rounded-pill border border-solid border-line bg-surface text-[15px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white"
              onClick={formSubmitHandler}
              disabled={isLoading || !title.trim()}
            >
              {isLoading ? (
                <>
                  <i className="bi bi-hourglass-split"></i>
                  Creating...
                </>
              ) : (
                <>
                  <i className="bi bi-check-circle"></i>
                  Create Category
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddCategoryForm;
