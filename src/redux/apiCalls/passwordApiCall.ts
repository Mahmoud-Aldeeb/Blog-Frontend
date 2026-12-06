import { passwordActions } from "../slices/passwordSlice";
import request from "../../utils/request";
import { toast } from "react-toastify";
import { apiErrorMessage } from "../../lib/apiError";
import type { AppThunk } from "../../types";

// Forgot Password
export function forgotPassword(email: string): AppThunk {
  return async () => {
    try {
      const { data } = await request.post<{ message: string }>(
        "/api/password/reset-password-link",
        { email }
      );
      toast.success(data?.message);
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
      await request.get(`/api/password/reset-password/${userId}/${token}`);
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
      const { data } = await request.post<{ message: string }>(
        `/api/password/reset-password/${user.userId}/${user.token}`,
        { password: newPassword }
      );
      toast.success(data.message);
    } catch (error) {
      toast.error(apiErrorMessage(error));
      console.log(error);
    }
  };
}
