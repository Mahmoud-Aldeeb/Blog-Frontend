import { authConfig, http } from "./http";
import type { Comment } from "../types";

export interface NewComment {
  text: string;
  postId: string;
  /** Set to answer an existing comment. */
  parentId?: string;
}

export const createComment = async (comment: NewComment, token: string): Promise<Comment> => {
  const { data } = await http.post<Comment>("/api/comments", comment, authConfig(token));
  return data;
};

export const updateComment = async (
  commentId: string,
  comment: { text: string },
  token: string
): Promise<Comment> => {
  const { data } = await http.put<Comment>(
    `/api/comments/${commentId}`,
    comment,
    authConfig(token)
  );
  return data;
};

export const deleteComment = async (commentId: string, token: string): Promise<void> => {
  await http.delete(`/api/comments/${commentId}`, authConfig(token));
};

export const fetchAllComments = async (token: string): Promise<Comment[]> => {
  const { data } = await http.get<Comment[]>("/api/comments", authConfig(token));
  return data;
};

export const toggleLikeComment = async (
  commentId: string,
  token: string
): Promise<{ likes: string[] }> => {
  const { data } = await http.put<{ likes: string[] }>(
    `/api/comments/like/${commentId}`,
    {},
    authConfig(token)
  );
  return data;
};
