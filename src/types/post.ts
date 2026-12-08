import type { PostAuthor } from "./user";

export interface PostImage {
  url: string;
  publicId?: string | null;
  format?: string;
  dimensions?: { width: number; height: number };
}

/** One page of post search results. */
export interface SearchResults {
  query: string;
  results: Post[];
  total: number;
  page: number;
  hasMore: boolean;
}

/** One page of the reader's saved posts. */
export interface BookmarksPage {
  page: number;
  total: number;
  hasMore: boolean;
  results: Post[];
}

/** What saving or unsaving a post returns. */
export interface BookmarkToggle {
  bookmarked: boolean;
  savedCount: number;
}

export interface Post {
  _id: string;
  title: string;
  description: string;
  excerpt?: string;
  image?: PostImage;
  category: string;
  user: PostAuthor;
  likes: string[];
  comments?: Comment[];
  commentCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Comment {
  _id: string;
  /** Present on the admin list payload. */
  id?: string;
  status?: string;
  text: string;
  /**
   * The author. A post's comments can carry the populated user, while the
   * admin list stores the id and keeps the name and photo on the comment.
   */
  user: string | PostAuthor;
  username?: string;
  profilePhoto?: string | import("./user").ProfilePhoto;
  postId: string;
  /** Set on a reply: the top-level comment it hangs under. */
  parentId?: string | null;
  /** Who a reply is addressed to. */
  replyToUsername?: string;
  likes: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface Category {
  _id: string;
  /** Present on some admin payloads alongside _id. */
  id?: string;
  title: string;
  user?: PostAuthor;
  createdAt?: string;
}
