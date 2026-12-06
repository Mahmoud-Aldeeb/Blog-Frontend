import { useState } from "react";
import "./comment-list.css";
import swal from "sweetalert";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import CommentItem from "./CommentItem";
import UpdateCommentModal from "./UpdateCommentModal";
import { createComment, deleteComment, toggleLikeComment } from "../../redux/apiCalls/commentApiCall";
import type { AppDispatch, AuthUser, Comment } from "../../types";

interface CommentListProps {
  comments?: Comment[];
}

interface AuthState {
  user: AuthUser | null;
}

/**
 * The comment thread under a post: top-level comments, their replies, and the
 * reply form. Presentation of a single comment lives in CommentItem.
 */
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
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const startReply = (comment: Comment) => {
    if (!user) return navigate("/login");
    setReplyingTo(comment._id);
    setReplyText("");
  };

  const cancelReply = () => setReplyingTo(null);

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

  const toggleLike = (comment: Comment) => {
    if (!user) return navigate("/login");
    dispatch(toggleLikeComment(comment._id));
  };

  const startEdit = (comment: Comment) => {
    setCommentForUpdate(comment);
    setUpdateComment(true);
  };

  const confirmDelete = (commentId: string) => {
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
    <CommentItem
      key={comment._id}
      comment={comment}
      isReply={isReply}
      user={user}
      replying={replyingTo === comment._id}
      replyText={replyText}
      onReplyTextChange={setReplyText}
      onStartReply={startReply}
      onCancelReply={cancelReply}
      onSubmitReply={sendReply}
      onToggleLike={toggleLike}
      onEdit={startEdit}
      onDelete={confirmDelete}
    />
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
                        onClick={() => setOpenThreads((prev) => ({ ...prev, [top._id]: true }))}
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
