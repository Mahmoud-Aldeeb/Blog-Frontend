export interface ProfilePhoto {
  url?: string;
  publicId?: string | null;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  bio?: string;
  profilePhoto?: ProfilePhoto;
  isAdmin?: boolean;
  isAccountVerified?: boolean;
  createdAt?: string;
}

/** The user as stored in auth state: the same shape plus the API token. */
export interface AuthUser extends User {
  token: string;
}
