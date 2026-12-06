import { formatDistanceToNow } from "date-fns";
import LikersButton from "../people/LikersButton";
import { commentAuthor } from "../../lib/commentAuthor";
import { initialsOf } from "../../lib/formatDate";
import type { AuthUser, Comment } from "../../types";

interface CommentItemProps {
  comment: Comment;
  isReply: boolean;
  /** The signed-in reader, or null when nobody is logged in. */
  user: AuthUser | null;
  /** True while the reply form under this comment is open. */
  replying: boolean;
  replyText: string;
  onReplyTextChange: (text: string) => void;
  onStartReply: (comment: Comment) => void;
  onCancelReply: () => void;
  onSubmitReply: (comment: Comment) => void;
  onToggleLike: (comment: Comment) => void;
  onEdit: (comment: Comment) => void;
  onDelete: (commentId: string) => void;
}

/**
 * One comment, or one reply. Presentation only: the list above it owns the
 * reply form state, the like calls and the edit and delete confirmations.
 */
const CommentItem = ({
  comment,
  isReply,
  user,
  replying,
  replyText,
  onReplyTextChange,
  onStartReply,
  onCancelReply,
  onSubmitReply,
  onToggleLike,
  onEdit,
  onDelete,
}: CommentItemProps) => {
  const author = commentAuthor(comment);
  const liked = Boolean(user && comment?.likes?.includes(user._id));

  return (
    <div key={comment?._id} className="comment-item">
      <div className="comment-decoration">
        <div className="comment-line"></div>
      </div>

      <div className="comment-header">
        <div className="comment-user-info">
          <div className="user-avatar">
            {author.photoUrl ? (
              <img
                // The live photo from the author's profile first, so a changed
                // photo shows on old comments too. The URL saved on the comment
                // is only a fallback.
                src={author.photoUrl}
                alt={comment?.username}
              />
            ) : (
              <span className="font-display text-[13px] font-bold tracking-normal text-accent">
                {initialsOf(author.name)}
              </span>
            )}
            <div className="user-status"></div>
          </div>
          <div className="user-details">
            <h4 className="user-name">{author.name}</h4>
            <div className="user-meta">
              <span className="comment-time">
                <i className="bi bi-clock"></i>
                {formatDistanceToNow(new Date(comment?.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>
          </div>
        </div>

        <div className="comment-actions">
          <button
            className={`inline-flex h-[30px] items-center gap-[7px] whitespace-nowrap rounded-pill border border-solid px-[11px] text-[12.5px] font-medium ${liked ? "border-[#f0d5d9] bg-[#fdf2f4] text-like" : "border-line bg-surface text-body hover:border-[#f0d5d9] hover:text-like"}`}
            onClick={() => onToggleLike(comment)}
          >
            <i className={`bi ${liked ? "bi-heart-fill" : "bi-heart"}`}></i>
            <span>{comment?.likes?.length || 0} Likes</span>
          </button>

          <button
            type="button"
            className="inline-flex h-[30px] items-center gap-[7px] whitespace-nowrap rounded-pill border border-solid border-line bg-surface px-[11px] text-[12.5px] font-medium text-body hover:border-[#d9d1c4] hover:text-ink"
            onClick={() => onStartReply(comment)}
          >
            <i className="bi bi-reply"></i>
            <span>Reply</span>
          </button>
        </div>
      </div>

      <div className="comment-content">
        <p>
          {isReply && comment.replyToUsername && comment.replyToUsername !== author.name && (
            <span className="mr-1 font-semibold text-accent">@{comment.replyToUsername}</span>
          )}
          {comment?.text}
        </p>
      </div>

      <div className="mt-1 pl-[2px]">
        <LikersButton
          kind="comments"
          id={comment?._id}
          count={comment?.likes?.length || 0}
          className="cursor-pointer border-0 bg-transparent p-0 text-[12.5px] font-medium text-muted underline-offset-2 hover:text-ink hover:underline"
        />
      </div>

      {replying && (
        <form
          className="mb-3 mt-2 flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitReply(comment);
          }}
        >
          <textarea
            autoFocus
            rows={3}
            value={replyText}
            onChange={(e) => onReplyTextChange(e.target.value)}
            placeholder={`Reply to ${author.name}...`}
            className="w-full resize-y rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] leading-[1.6] text-ink placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)]"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="h-10 cursor-pointer rounded-pill border border-solid border-line bg-surface px-4 text-[14px] font-medium text-ink"
              onClick={onCancelReply}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!replyText.trim()}
              className="h-10 cursor-pointer rounded-pill border border-solid border-accent bg-accent px-5 text-[14px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Reply
            </button>
          </div>
        </form>
      )}

      {user?._id === author.id && (
        <div className="comment-footer">
          <div className="comment-controls">
            <button
              className="inline-flex items-center justify-center gap-2 h-[30px] px-3 rounded-pill border border-solid border-line bg-surface text-[12.5px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white"
              onClick={() => onEdit(comment)}
            >
              <i className="bi bi-pencil-square"></i>
              Edit
            </button>
            <button
              className="inline-flex items-center gap-[7px] h-[30px] px-[12px] rounded-pill border border-solid border-[#f0d9d6] bg-[#fdf4f3] text-[12.5px] font-semibold text-danger hover:bg-[#fbeae8]"
              onClick={() => onDelete(comment?._id)}
            >
              <i className="bi bi-trash-fill"></i>
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommentItem;
