import { authActions } from "../slices/authSlice";
import { toast } from "react-toastify";
import { apiErrorMessage } from "../../lib/apiError";
import {
  googleLogin as googleLoginRequest,
  login,
  register,
  verifyEmail as verifyEmailRequest,
} from "../../services/auth";
import type { AppThunk, GoogleLoginResult } from "../../types";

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
      const data = await login(user);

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
      const message = await register(user);

      dispatch(authActions.register(message));
    } catch (error) {
      toast.error(apiErrorMessage(error, "Login failed"));
    }
  };
}

// Verify Email
export function verifyEmail(userId: string, token: string): AppThunk {
  return async (dispatch) => {
    try {
      await verifyEmailRequest(userId, token);
      dispatch(authActions.setIsEmailVerified());
    } catch (error) {
      console.log(error);
    }
  };
}

export function googleLogin(googleToken: string): AppThunk<Promise<GoogleLoginResult>> {
  return async (dispatch) => {
    try {
      const data = await googleLoginRequest(googleToken);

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
