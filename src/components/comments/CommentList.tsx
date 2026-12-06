import LikersButton from "../people/LikersButton";
import { useState } from "react";
import "./comment-list.css";
import UpdateCommentModal from "./UpdateCommentModal";
import swal from "sweetalert";
import { formatDistanceToNow } from "date-fns";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  deleteComment,
  toggleLikeComment,
} from "../../redux/apiCalls/commentApiCall";
import { createComment } from "../../redux/apiCalls/commentApiCall";
import type { AppDispatch, AuthUser, Comment } from "../../types";
import { commentAuthor } from "../../lib/commentAuthor";
import { initialsOf } from "../../lib/formatDate";

interface CommentListProps {
  comments?: Comment[];
}

interface AuthState {
  user: AuthUser | null;
}

const CommentList = ({ comments }: CommentListProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { user } = useSelector((state: { auth: AuthState }) => state.auth);

  const [updateComment, setUpdateComment] = useState(false);
  const [commentForUpdate, setCommentForUpdate] = useState<Comment | null>(null);

  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [openThreads, setOpenThreads] = useState<Record<string, boolean>>({});

  const topLevel = (comments || []).filter((c) => !c.parentId);
  const repliesOf = (id: string) =>
    (comments || [])
      .filter((c) => c.parentId === id)
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

  const startReply = (comment: Comment) => {
    if (!user) return navigate("/login");
    setReplyingTo(comment._id);
    setReplyText("");
  };

  const sendReply = (comment: Comment) => {
    if (!replyText.trim()) return;
    dispatch(
      createComment({
        text: replyText.trim(),
        postId: comment.postId,
        parentId: comment._id,
      })
    );
    const rootId = comment.parentId || comment._id;
    setOpenThreads((prev) => ({ ...prev, [rootId]: true }));
    setReplyingTo(null);
    setReplyText("");
  };

  const updateCommentHandler = (comment: Comment) => {
    setCommentForUpdate(comment);
    setUpdateComment(true);
  };

  const deleteCommentHandler = (commentId: string) => {
    swal({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover this comment!",
      icon: "warning",
      // sweetalert's own types do not accept `true` here, but that is the
      // option that renders the plain confirm/cancel pair. Runtime unchanged.
      buttons: true as unknown as (string | boolean)[],
      dangerMode: true,
    }).then((isOk) => {
      if (isOk) {
        dispatch(deleteComment(commentId));
      }
    });
  };

  const renderItem = (comment: Comment, isReply: boolean) => (
    <div key={comment?._id} className="comment-item">
              <div className="comment-decoration">
                <div className="comment-line"></div>
              </div>

              <div className="comment-header">
                <div className="comment-user-info">
                  <div className="user-avatar">
                    {commentAuthor(comment).photoUrl ? (
                      <img
                        // The live photo from the author's profile first, so a
                        // changed photo shows on old comments too. The URL saved
                        // on the comment is only a fallback.
                        src={commentAuthor(comment).photoUrl}
                        alt={comment?.username}
                      />
                    ) : (
                      <span className="font-display text-[13px] font-bold tracking-normal text-accent">
                        {initialsOf(commentAuthor(comment).name)}
                      </span>
                    )}
                    <div className="user-status"></div>
                  </div>
                  <div className="user-details">
                    <h4 className="user-name">{commentAuthor(comment).name}</h4>
                    <div className="user-meta">
                      {/* <span className="user-role">{comment?.text}</span> */}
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
                    className={`inline-flex h-[30px] items-center gap-[7px] whitespace-nowrap rounded-pill border border-solid px-[11px] text-[12.5px] font-medium ${user && comment?.likes?.includes(user._id) ? "border-[#f0d5d9] bg-[#fdf2f4] text-like" : "border-line bg-surface text-body hover:border-[#f0d5d9] hover:text-like"}`}
                    onClick={() =>
                      user
                        ? dispatch(toggleLikeComment(comment?._id))
                        : navigate("/login")
                    }
                  >
                    <i
                      className={`bi ${
                        user && comment?.likes?.includes(user._id)
                          ? "bi-heart-fill"
                          : "bi-heart"
                      }`}
                    ></i>
                    <span>{comment?.likes?.length || 0} Likes</span>
                  </button>

                  <button
                    type="button"
                    className="inline-flex h-[30px] items-center gap-[7px] whitespace-nowrap rounded-pill border border-solid border-line bg-surface px-[11px] text-[12.5px] font-medium text-body hover:border-[#d9d1c4] hover:text-ink"
                    onClick={() => startReply(comment)}
                  >
                    <i className="bi bi-reply"></i>
                    <span>Reply</span>
                  </button>
                </div>
              </div>

              <div className="comment-content">
                <p>
                  {isReply &&
                    comment.replyToUsername &&
                    comment.replyToUsername !== commentAuthor(comment).name && (
                      <span className="mr-1 font-semibold text-accent">
                        @{comment.replyToUsername}
                      </span>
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

              {replyingTo === comment._id && (
                <form
                  className="mb-3 mt-2 flex flex-col gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendReply(comment);
                  }}
                >
                  <textarea
                    autoFocus
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Reply to ${commentAuthor(comment).name}...`}
                    className="w-full resize-y rounded-sm border border-solid border-line bg-surface px-[14px] py-3 text-[15px] leading-[1.6] text-ink placeholder:text-[#9a9ea2] focus:border-accent focus:shadow-[0_0_0_3px_rgba(14,92,74,0.12)]"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      className="h-10 cursor-pointer rounded-pill border border-solid border-line bg-surface px-4 text-[14px] font-medium text-ink"
                      onClick={() => setReplyingTo(null)}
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

              {user?._id === commentAuthor(comment).id && (
                <div className="comment-footer">
                  <div className="comment-controls">
                    <button
                      className="inline-flex items-center justify-center gap-2 h-[30px] px-3 rounded-pill border border-solid border-line bg-surface text-[12.5px] font-semibold text-ink transition-[border-color,background] duration-150 hover:border-[#d9d1c4] hover:bg-white"
                      onClick={() => updateCommentHandler(comment)}
                    >
                      <i className="bi bi-pencil-square"></i>
                      Edit
                    </button>
                    <button
                      className="inline-flex items-center gap-[7px] h-[30px] px-[12px] rounded-pill border border-solid border-[#f0d9d6] bg-[#fdf4f3] text-[12.5px] font-semibold text-danger hover:bg-[#fbeae8]"
                      onClick={() => deleteCommentHandler(comment?._id)}
                    >
                      <i className="bi bi-trash-fill"></i>
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
  );

  return (
    <div className="mt-[6px]">
      <div className="comments-list">
        {comments?.length === 0 ? (
          <div className="no-comments">
            <div className="no-comments-icon">
              <i className="bi bi-chat-left"></i>
            </div>
            <h4>No Comments Yet</h4>
            <p>Be the first to share your thoughts!</p>
          </div>
        ) : (
          topLevel.map((top) => {
            const replies = repliesOf(top._id);
            const open = openThreads[top._id] || replies.length <= 2;
            const shown = open ? replies : replies.slice(0, 1);
            return (
              <div key={top._id}>
                {renderItem(top, false)}
                {replies.length > 0 && (
                  <div className="ml-5 mt-1 border-l border-solid border-line pl-4 max-[820px]:ml-3 max-[820px]:pl-3">
                    {shown.map((r) => renderItem(r, true))}
                    {!open && (
                      <button
                        type="button"
                        className="mb-3 mt-1 cursor-pointer border-0 bg-transparent p-0 text-[13px] font-semibold text-accent"
                        onClick={() =>
                          setOpenThreads((prev) => ({ ...prev, [top._id]: true }))
                        }
                      >
                        Show {replies.length - 1} more{" "}
                        {replies.length - 1 === 1 ? "reply" : "replies"}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {updateComment && (
        <UpdateCommentModal
          commentForUpdate={commentForUpdate}
          setUpdateComment={setUpdateComment}
        />
      )}
    </div>
  );
};

export default CommentList;
