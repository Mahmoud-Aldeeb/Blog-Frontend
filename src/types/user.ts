export interface ProfilePhoto {
  url?: string;
  publicId?: string | null;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  /** Post ids the account owns, as the users list returns them. */
  posts?: string[];
  /** Number of posts the user has written, counted by the admin users API. */
  postsCount?: number;
  bio?: string;
  profilePhoto?: ProfilePhoto;
  isAdmin?: boolean;
  isAccountVerified?: boolean;
  createdAt?: string;
}

/**
 * The author fields a public post or comment carries. The API never sends the
 * email or the unsubscribe token with a post, so they are not here.
 */
export interface PostAuthor {
  _id: string;
  username: string;
  profilePhoto?: ProfilePhoto;
  bio?: string;
}

/** The user as stored in auth state: the same shape plus the API token. */
export interface AuthUser extends User {
  token: string;
  /** Present on the login response: how the account signs in. */
  authMethod?: string;
  googlePicture?: string;
  googleName?: string;
}
