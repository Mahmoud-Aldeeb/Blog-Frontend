import type { Category, Comment, Post } from "./post";
import type { AuthUser, ProfilePhoto, User } from "./user";

/**
 * The profile endpoint returns a user plus their populated posts and reply
 * count. `posts` is Post[] here and string[] (ids) on the users list, so the
 * base field is replaced rather than widened.
 */
export interface ProfileUser extends Omit<User, "posts"> {
  posts?: Post[];
  repliesReceived?: number;
  followersCount?: number;
  followingCount?: number;
  fullName?: string;
  authMethod?: string;
}

export interface GoogleAuthState {
  isGoogleUser: boolean;
  googleData: { picture?: string; name?: string } | null;
  isLoading: boolean;
}

export interface AuthState {
  user: AuthUser | null;
  registerMessage: string | null;
  isEmailVerified: boolean;
  googleAuth: GoogleAuthState;
}

export interface ProfileState {
  profile: ProfileUser | null;
  loading: boolean;
  isProfileDeleted: boolean;
  usersCount: number | null;
  usersCountAll: number | null;
  profiles: User[];
}

export interface PostState {
  posts: Post[];
  postsCount: number | null;
  postsCate: Post[];
  loading: boolean;
  error: string | null;
  isPostCreated: boolean;
  post: Post | null;
}

export interface CategoryState {
  categories: Category[];
  categoriesCount: number | null;
}

export interface CommentState {
  comments: Comment[];
  commentLikes: { likes: string[] } | null;
}

export interface PasswordState {
  isError: boolean;
}

export interface RootState {
  auth: AuthState;
  profile: ProfileState;
  post: PostState;
  category: CategoryState;
  comment: CommentState;
  password: PasswordState;
}

/** Payload of the like endpoints: the updated id list. */
export interface LikesPayload {
  likes: string[];
}

/** Which comment was liked, with its updated id list. */
export interface CommentLikePayload {
  commentId: string;
  likes: string[];
}

export type { ProfilePhoto };
