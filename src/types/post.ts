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
  text: string;
  /** The author's id. The name and photo are stored on the comment itself. */
  user: string;
  username: string;
  profilePhoto?: string;
  postId: string;
  likes: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface Category {
  _id: string;
  title: string;
  user?: User;
  createdAt?: string;
}
