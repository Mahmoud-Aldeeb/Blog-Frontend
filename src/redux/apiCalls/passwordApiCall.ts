import { passwordActions } from "../slices/passwordSlice";
import { toast } from "react-toastify";
import { apiErrorMessage } from "../../lib/apiError";
import {
  checkResetLink,
  requestResetLink,
  submitNewPassword,
} from "../../services/password";
import type { AppThunk } from "../../types";

// Forgot Password
export function forgotPassword(email: string): AppThunk {
  return async () => {
    try {
      toast.success(await requestResetLink(email));
    } catch (error) {
      toast.error(apiErrorMessage(error));
      console.log(error);
    }
  };
}

// Get Reset Password
export function getResetPassword(userId: string, token: string): AppThunk {
  return async (dispatch) => {
    try {
      await checkResetLink(userId, token);
    } catch (error) {
      console.log(`getReset ${String(error)}`);
      dispatch(passwordActions.setError());
    }
  };
}

// Reset The Password
export function resetPassword(
  newPassword: string,
  user: { userId: string; token: string }
): AppThunk {
  return async () => {
    try {
      toast.success(await submitNewPassword(newPassword, user));
    } catch (error) {
      toast.error(apiErrorMessage(error));
      console.log(error);
    }
  };
}
