import { postActions } from "../slices/postSlice";
import { commentActions } from "../slices/commentSlice";
import { toast } from "react-toastify";
import { apiErrorMessage } from "../../lib/apiError";
import {
  createComment as createCommentRequest,
  deleteComment as deleteCommentRequest,
  fetchAllComments as fetchAllCommentsRequest,
  toggleLikeComment as toggleLikeCommentRequest,
  updateComment as updateCommentRequest,
} from "../../services/comments";
import type { AppThunk } from "../../types";

export interface NewComment {
  text: string;
  postId: string;
  /** Set to answer an existing comment. */
  parentId?: string;
}

// create comment
export function createComment(newComment: NewComment): AppThunk {
  return async (dispatch, getState) => {
    try {
      const data = await createCommentRequest(newComment, getState().auth.user!.token);

      dispatch(postActions.addCommentToPost(data));
    } catch (error) {
      toast.error(apiErrorMessage(error, "Login failed"));
    }
  };
}

// update comment
export function updateComment(
  commentId: string,
  comment: { text: string }
): AppThunk {
  return async (dispatch, getState) => {
    try {
      const data = await updateCommentRequest(commentId, comment, getState().auth.user!.token);

      dispatch(postActions.updateCommentPost(data));
    } catch (error) {
      toast.error(apiErrorMessage(error, "Login failed"));
    }
  };
}

// delete comment
export function deleteComment(commentId: string): AppThunk {
  return async (dispatch, getState) => {
    try {
      await deleteCommentRequest(commentId, getState().auth.user!.token);

      dispatch(commentActions.deleteComment(commentId));
      dispatch(postActions.deleteCommentFromPost(commentId));
    } catch (error) {
      toast.error(apiErrorMessage(error, "Login failed"));
    }
  };
}

// fetch All comments
export function fetchAllComments(): AppThunk {
  return async (dispatch, getState) => {
    try {
      const data = await fetchAllCommentsRequest(getState().auth.user!.token);

      dispatch(commentActions.setComments(data));
    } catch (error) {
      toast.error(apiErrorMessage(error, "Login failed"));
    }
  };
}

// toggle like comment
export function toggleLikeComment(commentId: string): AppThunk {
  return async (dispatch, getState) => {
    try {
      const data = await toggleLikeCommentRequest(commentId, getState().auth.user!.token);
      const payload = { commentId, likes: data.likes };

      // The admin list and the open post hold separate copies of the comment,
      // so both need the new id list or the count stays stale on one of them.
      dispatch(commentActions.setLike(data));
      dispatch(commentActions.setCommentLike(payload));
      dispatch(postActions.setCommentLike(payload));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}
