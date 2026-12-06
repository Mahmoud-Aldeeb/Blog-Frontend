import { postActions } from "../slices/postSlice";
import { commentActions } from "../slices/commentSlice";
import request from "../../utils/request";
import { toast } from "react-toastify";
import { apiErrorMessage } from "../../lib/apiError";
import type { AppThunk, Comment } from "../../types";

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
      const { data } = await request.post<Comment>(
        "/api/comments",
        newComment,
        {
          headers: {
            Authorization: `Bearer ${getState().auth.user!.token}`,
          },
        }
      );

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
      const { data } = await request.put<Comment>(
        `/api/comments/${commentId}`,
        comment,
        {
          headers: {
            Authorization: `Bearer ${getState().auth.user!.token}`,
          },
        }
      );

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
      await request.delete(`/api/comments/${commentId}`, {
        headers: {
          Authorization: `Bearer ${getState().auth.user!.token}`,
        },
      });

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
      const { data } = await request.get<Comment[]>(`/api/comments`, {
        headers: {
          Authorization: `Bearer ${getState().auth.user!.token}`,
        },
      });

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
      const { data } = await request.put<{ likes: string[] }>(
        `/api/comments/like/${commentId}`,
        {},
        {
          headers: {
            Authorization: "Bearer " + getState().auth.user!.token,
          },
        }
      );

      dispatch(commentActions.setLike(data));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}
