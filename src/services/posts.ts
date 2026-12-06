import { authConfig, http } from "./http";
import type { PeoplePage, Post, PostQuery } from "../types";

/** How many posts a feed request returns. */
export const POST_PER_PAGE = 6;

/** One page of the public feed, optionally filtered by category. */
export const fetchPostsPage = async (query: PostQuery): Promise<Post[]> => {
  const params = new URLSearchParams();
  if (query.pageNumber) params.set("pageNumber", String(query.pageNumber));
  if (query.category) params.set("category", query.category);
  const { data } = await http.get<Post[]>(`/api/posts?${params.toString()}`);
  return data;
};

/** One page of posts written by the people the reader follows. */
export const fetchFollowingPage = async (pageNumber: number, token: string): Promise<Post[]> => {
  const { data } = await http.get<Post[]>(
    `/api/posts/following?pageNumber=${pageNumber}`,
    authConfig(token)
  );
  return data;
};

/** The people behind a like count on a post or a comment. */
export const fetchLikers = async (
  kind: "posts" | "comments",
  id: string,
  page: number
): Promise<PeoplePage> => {
  const { data } = await http.get<PeoplePage>(`/api/${kind}/${id}/likes?page=${page}`);
  return data;
};
