import { authActions } from "../slices/authSlice";
import request from "../../utils/request";
import { toast } from "react-toastify";
import { apiErrorMessage } from "../../lib/apiError";
import type { AppThunk, AuthUser } from "../../types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

// Login user
export function loginUser(user: LoginPayload): AppThunk {
  return async (dispatch) => {
    try {
      const { data } = await request.post<AuthUser>("/api/auth/login", user);

      dispatch(authActions.login(data));
      localStorage.setItem("userInfo", JSON.stringify(data));
    } catch (error) {
      toast.error(apiErrorMessage(error, "Login failed"));
    }
  };
}

// Logout user
export function logoutUser(): AppThunk {
  return (dispatch) => {
    dispatch(authActions.logout());
    localStorage.removeItem("userInfo");
  };
}

// Register user
export function registerUser(user: RegisterPayload): AppThunk {
  return async (dispatch) => {
    try {
      const { data } = await request.post<{ message: string }>(
        "/api/auth/register",
        user
      );

      dispatch(authActions.register(data.message));
    } catch (error) {
      toast.error(apiErrorMessage(error, "Login failed"));
    }
  };
}

// Verify Email
export function verifyEmail(userId: string, token: string): AppThunk {
  return async (dispatch) => {
    try {
      await request.get(`/api/auth/${userId}/verify/${token}`);
      dispatch(authActions.setIsEmailVerified());
    } catch (error) {
      console.log(error);
    }
  };
}

export interface GoogleLoginResult {
  success: boolean;
  data?: AuthUser;
  error?: string;
}

export function googleLogin(googleToken: string): AppThunk<Promise<GoogleLoginResult>> {
  return async (dispatch) => {
    try {
      const { data } = await request.post<AuthUser & { message?: string }>(
        "/api/auth/google",
        { googleToken }
      );

      dispatch(authActions.login(data));
      localStorage.setItem("userInfo", JSON.stringify(data));

      setTimeout(() => {
        window.location.href = "/";
      }, 1000);

      toast.success(data.message || "تم تسجيل الدخول بنجاح!");

      return { success: true, data };
    } catch (error) {
      const errorMessage = apiErrorMessage(error, "Google login failed");
      toast.error(errorMessage);

      return { success: false, error: errorMessage };
    }
  };
}
