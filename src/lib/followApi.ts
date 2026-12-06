import request from "../utils/request";
import type { PeoplePage } from "../components/people/PeopleModal";

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } });

export interface FollowResult {
  isFollowing: boolean;
  followersCount: number;
}

export const fetchFollowState = async (id: string, token: string) =>
  (await request.get<{ isFollowing: boolean }>(`/api/users/follow/${id}`, auth(token))).data
    .isFollowing;

export const followUser = async (id: string, token: string) =>
  (await request.post<FollowResult>(`/api/users/follow/${id}`, {}, auth(token))).data;

export const unfollowUser = async (id: string, token: string) =>
  (await request.delete<FollowResult>(`/api/users/follow/${id}`, auth(token))).data;

export const fetchFollowers = async (id: string, page: number) =>
  (await request.get<PeoplePage>(`/api/users/profile/${id}/followers?page=${page}`)).data;

export const fetchFollowing = async (id: string, page: number) =>
  (await request.get<PeoplePage>(`/api/users/profile/${id}/following?page=${page}`)).data;
