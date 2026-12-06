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
import type { AppDispatch, AuthUser, Comment } from "../../types";
import { commentAuthor } from "../../lib/commentAuthor";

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
          comments?.map((comment) => (
            <div key={comment?._id} className="comment-item">
              <div className="comment-decoration">
                <div className="comment-line"></div>
              </div>

              <div className="comment-header">
                <div className="comment-user-info">
                  <div className="user-avatar">
                    <img
                      // The live photo from the author's profile first, so a
                      // changed photo shows on old comments too. The URL saved
                      // on the comment is only a fallback.
                      src={commentAuthor(comment).photoUrl}
                      alt={comment?.username}
                    />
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

                  {/* <button
                    className="reply-btn"
                    // onClick={() => handleReplyComment(comment.id)}
                  >
                    <i className="bi bi-reply-fill"></i>
                    Reply
                  </button> */}
                </div>
              </div>

              <div className="comment-content">
                <p>{comment?.text}</p>
              </div>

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
          ))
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
