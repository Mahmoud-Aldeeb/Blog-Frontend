import { authConfig, http } from "./http";
import type { PeoplePage, ProfilePhoto, ProfileUser, User } from "../types";

export interface FollowResult {
  isFollowing: boolean;
  followersCount: number;
}

/** Does the logged-in reader follow this writer? */
export const fetchFollowState = async (id: string, token: string): Promise<boolean> => {
  const { data } = await http.get<{ isFollowing: boolean }>(
    `/api/users/follow/${id}`,
    authConfig(token)
  );
  return data.isFollowing;
};

export const followUser = async (id: string, token: string): Promise<FollowResult> => {
  const { data } = await http.post<FollowResult>(`/api/users/follow/${id}`, {}, authConfig(token));
  return data;
};

export const unfollowUser = async (id: string, token: string): Promise<FollowResult> => {
  const { data } = await http.delete<FollowResult>(`/api/users/follow/${id}`, authConfig(token));
  return data;
};

export const fetchFollowers = async (id: string, page: number): Promise<PeoplePage> => {
  const { data } = await http.get<PeoplePage>(`/api/users/profile/${id}/followers?page=${page}`);
  return data;
};

export const fetchFollowing = async (id: string, page: number): Promise<PeoplePage> => {
  const { data } = await http.get<PeoplePage>(`/api/users/profile/${id}/following?page=${page}`);
  return data;
};

export interface UpdateProfilePayload {
  username?: string;
  bio?: string;
  email?: string;
  /** Only sent when the profile form also changes the password. */
  password?: string;
}

export const fetchProfile = async (id: string): Promise<ProfileUser> => {
  const { data } = await http.get<ProfileUser>(`/api/users/profile/${id}`);
  return data;
};

/**
 * The multipart boundary has to come from the browser, so no Content-Type is
 * set here: setting it by hand strips the boundary and the server sees no file.
 */
export const uploadProfilePhoto = async (
  form: FormData,
  token: string
): Promise<{ profilePhoto: ProfilePhoto; message?: string }> => {
  const { data } = await http.post<{ profilePhoto: ProfilePhoto; message?: string }>(
    "/api/users/profile/profile-photo-upload",
    form,
    authConfig(token)
  );
  return data;
};

export const updateProfile = async (
  id: string,
  profile: UpdateProfilePayload,
  token: string
): Promise<ProfileUser & { message?: string }> => {
  const { data } = await http.put<ProfileUser & { message?: string }>(
    `/api/users/profile/${id}`,
    profile,
    authConfig(token)
  );
  return data;
};

export const deleteProfile = async (id: string, token: string): Promise<{ message?: string }> => {
  const { data } = await http.delete<{ message?: string }>(
    `/api/users/profile/${id}`,
    authConfig(token)
  );
  return data;
};

export const fetchUsersCount = async (token: string): Promise<number> => {
  const { data } = await http.get<number>("/api/users/count", authConfig(token));
  return data;
};

export const fetchUsersCountAll = async (): Promise<number> => {
  const { data } = await http.get<number>("/api/users/countAll");
  return data;
};

export const fetchAllUserProfiles = async (token: string): Promise<User[]> => {
  const { data } = await http.get<User[]>("/api/users/profile", authConfig(token));
  return data;
};

/** A few usernames that start with what was typed after @. */
export const searchUsernames = async (
  fragment: string
): Promise<{ _id: string; username: string }[]> => {
  const { data } = await http.get<{ users: { _id: string; username: string }[] }>(
    `/api/users/search?q=${encodeURIComponent(fragment)}`
  );
  return data.users;
};
