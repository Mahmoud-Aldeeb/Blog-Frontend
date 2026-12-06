import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { fetchFollowState, followUser, unfollowUser } from "../services/users";
import type { AuthUser } from "../types";

interface UseFollowInput {
  /** The profile being looked at. */
  profileId?: string;
  /** The signed-in reader, or null. */
  user: AuthUser | null;
  /** Followers count that came with the profile payload. */
  initialFollowersCount: number;
}

/**
 * Follow state for a profile: whether the reader follows this writer, how many
 * followers the writer has, and the optimistic toggle behind the button. A
 * failed call puts both numbers back and says so.
 */
export const useFollow = ({ profileId, user, initialFollowersCount }: UseFollowInput) => {
  const navigate = useNavigate();
  const [isFollowing, setIsFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [followersCount, setFollowersCount] = useState(initialFollowersCount);

  useEffect(() => {
    setFollowersCount(initialFollowersCount);
  }, [profileId, initialFollowersCount]);

  // Asking about your own profile is pointless: it is always false.
  useEffect(() => {
    setIsFollowing(false);
    if (user?.token && profileId && user._id !== profileId) {
      fetchFollowState(profileId, user.token)
        .then(setIsFollowing)
        .catch(() => undefined);
    }
  }, [profileId, user?._id, user?.token]);

  const toggleFollow = async () => {
    if (!user?.token) return navigate("/login");
    if (!profileId || followBusy) return;

    setFollowBusy(true);
    const wasFollowing = isFollowing;
    setIsFollowing(!wasFollowing);
    setFollowersCount((count) => Math.max(0, count + (wasFollowing ? -1 : 1)));
    try {
      const result = wasFollowing
        ? await unfollowUser(profileId, user.token)
        : await followUser(profileId, user.token);
      setIsFollowing(result.isFollowing);
      setFollowersCount(result.followersCount);
    } catch {
      setIsFollowing(wasFollowing);
      setFollowersCount((count) => Math.max(0, count + (wasFollowing ? 1 : -1)));
      toast.error("Could not update follow. Try again.");
    } finally {
      setFollowBusy(false);
    }
  };

  return { isFollowing, followBusy, followersCount, toggleFollow };
};
