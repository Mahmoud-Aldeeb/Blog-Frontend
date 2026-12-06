import { authConfig, http, uploadConfig } from "./http";
import type {
  BookmarkToggle,
  BookmarksPage,
  PeoplePage,
  Post,
  PostQuery,
  SearchResults,
} from "../types";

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

/** The post ids this reader has saved, for the bookmark buttons. */
export const fetchBookmarkIds = async (token: string): Promise<string[]> => {
  const { data } = await http.get<{ ids: string[] }>("/api/posts/bookmarks/ids", authConfig(token));
  return data.ids;
};

/** Saves a post, or unsaves it when it was already saved. */
export const toggleBookmarkPost = async (postId: string, token: string): Promise<BookmarkToggle> => {
  const { data } = await http.put<BookmarkToggle>(
    `/api/posts/${postId}/bookmark`,
    {},
    authConfig(token)
  );
  return data;
};

/** One page of the reader's saved posts, newest save first. */
export const fetchBookmarksPage = async (pageNumber: number, token: string): Promise<BookmarksPage> => {
  const { data } = await http.get<BookmarksPage>(
    `/api/posts/bookmarks?pageNumber=${pageNumber}`,
    authConfig(token)
  );
  return data;
};

/** One page of post search results: title, body or writer name. */
export const fetchSearchPage = async (q: string, pageNumber: number): Promise<SearchResults> => {
  const params = new URLSearchParams({ q, pageNumber: String(pageNumber) });
  const { data } = await http.get<SearchResults>(`/api/posts/search?${params.toString()}`);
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

export const fetchPostsCount = async (): Promise<number> => {
  const { data } = await http.get<number>("/api/posts/count");
  return data;
};

export const fetchAllPosts = async (): Promise<Post[]> => {
  const { data } = await http.get<Post[]>("/api/posts");
  return data;
};

export const fetchPost = async (postId: string): Promise<Post> => {
  const { data } = await http.get<Post>(`/api/posts/${postId}`);
  return data;
};

export const createPost = async (
  form: FormData,
  token: string,
  onProgress?: (percent: number) => void
): Promise<void> => {
  await http.post("/api/posts", form, {
    ...uploadConfig(token),
    onUploadProgress: onProgress
      ? (event) => {
          const total = event.total || 0;
          if (!total) return;
          onProgress(Math.min(100, Math.round((event.loaded * 100) / total)));
        }
      : undefined,
  });
};

export const updatePostImage = async (
  form: FormData,
  postId: string,
  token: string
): Promise<void> => {
  await http.put(`/api/posts/upload-image/${postId}`, form, uploadConfig(token));
};

export const updatePost = async (
  post: { title: string; description: string; excerpt?: string; category: string },
  postId: string,
  token: string
): Promise<Post> => {
  const { data } = await http.put<Post>(`/api/posts/${postId}`, post, authConfig(token));
  return data;
};

export const deletePost = async (
  postId: string,
  token: string
): Promise<{ postId: string; message: string }> => {
  const { data } = await http.delete<{ postId: string; message: string }>(
    `/api/posts/${postId}`,
    authConfig(token)
  );
  return data;
};

export const togglePostLike = async (
  postId: string,
  token: string
): Promise<{ likes: string[] }> => {
  const { data } = await http.put<{ likes: string[] }>(
    `/api/posts/like/${postId}`,
    {},
    authConfig(token)
  );
  return data;
};
