import { profileActions } from "../slices/profileSlice";
import { toast } from "react-toastify";
import { authActions } from "../slices/authSlice";
import { uploadErrorMessage } from "../../lib/apiError";
import { apiErrorMessage } from "../../lib/apiError";
import {
  deleteProfile as deleteProfileRequest,
  fetchAllUserProfiles,
  fetchProfile,
  fetchUsersCount,
  fetchUsersCountAll,
  updateProfile as updateProfileRequest,
  uploadProfilePhoto as uploadProfilePhotoRequest,
} from "../../services/users";
import type { AppThunk, AuthUser, ProfilePhoto } from "../../types";

export interface UpdateProfilePayload {
  username?: string;
  bio?: string;
  email?: string;
  /** Only sent when the profile form also changes the password. */
  password?: string;
}

export interface ProfilePhotoResult {
  ok: boolean;
  profilePhoto?: ProfilePhoto;
}

// Get User profile
export function getUserProfile(userId: string): AppThunk {
  return async (dispatch) => {
    try {
      const data = await fetchProfile(userId);

      dispatch(profileActions.setProfile(data));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}

// Upload Profile Photo
export function uploadProfilePhoto(newPhoto: FormData): AppThunk<Promise<ProfilePhotoResult>> {
  return async (dispatch, getState) => {
    try {
      // Content-Type is left to the browser so axios can set the multipart
      // boundary; setting it by hand strips the boundary and multer sees no file.
      const data = await uploadProfilePhotoRequest(newPhoto, getState().auth.user!.token);

      dispatch(profileActions.setProfilePhoto(data.profilePhoto));
      dispatch(authActions.setUserPhoto(data.profilePhoto));

      // modify localStorage userInfo
      const user = JSON.parse(
        localStorage.getItem("userInfo") || "null"
      ) as AuthUser | null;
      if (user) {
        user.profilePhoto = data?.profilePhoto;
        localStorage.setItem("userInfo", JSON.stringify(user));
      }

      toast.success(data?.message || "Profile photo updated");
      return { ok: true, profilePhoto: data.profilePhoto };
    } catch (error) {
      // Never swallow the reason: a plain-text 413 or a blocked request used to
      // leave the toast empty, so the upload failed with nothing on screen.
      toast.error(uploadErrorMessage(error));
      return { ok: false };
    }
  };
}

// Update Profile
export function updateProfile(
  userId: string,
  profile: UpdateProfilePayload
): AppThunk {
  return async (dispatch, getState) => {
    try {
      const data = await updateProfileRequest(userId, profile, getState().auth.user!.token);

      dispatch(profileActions.updateProfile(data));
      dispatch(authActions.setUsername(data.username));

      // modify localStorage userInfo
      const user = JSON.parse(localStorage.getItem("userInfo") || "null") as
        | AuthUser
        | null;
      if (user) {
        user.username = data?.username;
        localStorage.setItem("userInfo", JSON.stringify(user));
      }

      toast.success(data.message);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}

// Delete Profile (Account)
export function deleteProfile(userId: string): AppThunk {
  return async (dispatch, getState) => {
    try {
      dispatch(profileActions.setLoading());
      const data = await deleteProfileRequest(userId, getState().auth.user!.token);

      dispatch(profileActions.setIsProfileDeleted());
      toast.success(data?.message);
      setTimeout(() => {
        dispatch(profileActions.clearIsProfileDeleted());
      }, 2000);
    } catch (error) {
      toast.error(apiErrorMessage(error));
      dispatch(profileActions.clearLoading());
    }
  };
}

// Get Users Count (for admin dashboard)
export function getUsersCount(): AppThunk {
  return async (dispatch, getState) => {
    try {
      const data = await fetchUsersCount(getState().auth.user!.token);

      dispatch(profileActions.setUserCount(data));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}

// Get Users Count (for all)
export function getUsersCountAll(): AppThunk<Promise<void>> {
  return async (dispatch) => {
    try {
      const data = await fetchUsersCountAll();

      dispatch(profileActions.setUserCountAll(data));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}

// Get All Users Profile (for admin dashboard)
export function getAllUsersProfile(): AppThunk {
  return async (dispatch, getState) => {
    try {
      const data = await fetchAllUserProfiles(getState().auth.user!.token);

      dispatch(profileActions.setProfiles(data));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}
