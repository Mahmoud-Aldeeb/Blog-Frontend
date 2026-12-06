import { authConfig, http } from "./http";
import type { PeoplePage } from "../types";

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
