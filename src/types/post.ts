import type { User } from "./user";

export interface PostImage {
  url: string;
  publicId?: string | null;
  format?: string;
  dimensions?: { width: number; height: number };
}

export interface Post {
  _id: string;
  title: string;
  description: string;
  excerpt?: string;
  image?: PostImage;
  category: string;
  user: User;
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
  user: string | import("./user").User;
  username?: string;
  profilePhoto?: string | import("./user").ProfilePhoto;
  postId: string;
  likes: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface Category {
  _id: string;
  /** Present on some admin payloads alongside _id. */
  id?: string;
  title: string;
  user?: User;
  createdAt?: string;
}
