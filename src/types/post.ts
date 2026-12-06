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
  user: User;
  postId: string;
  createdAt: string;
}

export interface Category {
  _id: string;
  title: string;
  user?: User;
  createdAt?: string;
}
