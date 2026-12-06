import { useState } from "react";
import type { FormEvent } from "react";
import { toast } from "react-toastify";
import "./add-comment.css";
import { useDispatch } from "react-redux";
import { createComment } from "../../redux/apiCalls/commentApiCall";
import type { AppDispatch } from "../../types";

interface AddCommentProps {
  postId: string;
}

const AddComment = ({ postId }: AddCommentProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const [text, setText] = useState("");

  // Form Submit Handler
  const formSubmitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (text.trim() === "") return toast.error("Please write something");

    toast.success("Comment added successfully!");
    dispatch(createComment({ text, postId }));
    setText("");
  };

  return (
    <div className="mb-[22px] rounded-lg border border-line bg-surface p-[18px]">
      <form onSubmit={formSubmitHandler} className="flex flex-col gap-3">
        <div className="relative">
          <textarea
            placeholder="Write your comment here..."
            className="w-full rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)] min-h-[120px] resize-y leading-[1.6]"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
          />

        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-[14px] text-[12.5px] text-muted max-[820px]:hidden">
            <div className="inline-flex items-center gap-[6px]">
              <i className="bi bi-type"></i>
              <span>Markdown supported</span>
            </div>
            <div className="inline-flex items-center gap-[6px]">
              <i className="bi bi-emoji-smile"></i>
              <span>Be respectful</span>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-pill border border-solid border-accent bg-accent px-[22px] text-[15px] font-semibold text-white transition-colors hover:border-accent-ink hover:bg-accent-ink active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!text.trim()}
          >
            <span className="btn-text">Post Comment</span>
            <i className="bi bi-send-fill"></i>
            <div className="btn-glow"></div>
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddComment;
