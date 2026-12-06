import { profileActions } from "../slices/profileSlice";
import request from "../../utils/request";
import { toast } from "react-toastify";
import { authActions } from "../slices/authSlice";
import { getErrorMessage } from "../../utils/imageUpload";
import { apiErrorMessage } from "../../lib/apiError";
import type {
  AppThunk,
  AuthUser,
  ProfilePhoto,
  ProfileUser,
  User,
} from "../../types";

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
      const { data } = await request.get<ProfileUser>(
        `/api/users/profile/${userId}`
      );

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
      const { data } = await request.post<{
        profilePhoto: ProfilePhoto;
        message?: string;
      }>(`/api/users/profile/profile-photo-upload`, newPhoto, {
        headers: {
          Authorization: "Bearer " + getState().auth.user!.token,
        },
      });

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
      toast.error(getErrorMessage(error));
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
      const { data } = await request.put<ProfileUser & { message?: string }>(
        `/api/users/profile/${userId}`,
        profile,
        {
          headers: {
            Authorization: "Bearer " + getState().auth.user!.token,
          },
        }
      );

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
      const { data } = await request.delete<{ message?: string }>(
        `/api/users/profile/${userId}`,
        {
          headers: {
            Authorization: "Bearer " + getState().auth.user!.token,
          },
        }
      );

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
      const { data } = await request.get<number>(`/api/users/count`, {
        headers: {
          Authorization: "Bearer " + getState().auth.user!.token,
        },
      });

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
      const { data } = await request.get<number>(`/api/users/countAll`);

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
      const { data } = await request.get<User[]>(`/api/users/profile`, {
        headers: {
          Authorization: "Bearer " + getState().auth.user!.token,
        },
      });

      dispatch(profileActions.setProfiles(data));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}
