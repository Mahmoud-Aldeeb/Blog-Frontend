import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { AuthState, AuthUser, ProfilePhoto } from "../../types";

const storedUser = (): AuthUser | null => {
  const raw = localStorage.getItem("userInfo");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
};

const initialState: AuthState = {
  user: storedUser(),
  registerMessage: null,
  isEmailVerified: false,
  googleAuth: {
    isGoogleUser: false,
    googleData: null,
    isLoading: false,
  },
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
      state.registerMessage = null;
      // تحقق إذا كان مستخدم جيميل
      state.googleAuth.isGoogleUser =
        action.payload.authMethod === "google" ||
        action.payload.authMethod === "both";
      if (action.payload.googlePicture) {
        state.googleAuth.googleData = {
          picture: action.payload.googlePicture,
          name: action.payload.googleName,
        };
      }
    },
    logout(state) {
      state.user = null;
      state.googleAuth.isGoogleUser = false;
      state.googleAuth.googleData = null;
    },
    register(state, action: PayloadAction<string | null>) {
      state.registerMessage = action.payload;
    },
    setUserPhoto(state, action: PayloadAction<ProfilePhoto>) {
      state.user!.profilePhoto = action.payload;
    },
    setUsername(state, action: PayloadAction<string>) {
      state.user!.username = action.payload;
    },
    setIsEmailVerified(state) {
      state.isEmailVerified = true;
      state.registerMessage = null;
    },
    setGoogleAuthLoading(state, action: PayloadAction<boolean>) {
      state.googleAuth.isLoading = action.payload;
    },
    updateGoogleUserData(state, action: PayloadAction<Partial<AuthUser>>) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem("userInfo", JSON.stringify(state.user));
      }
    },
  },
});

const authReducer = authSlice.reducer;
const authActions = authSlice.actions;

export { authReducer, authActions };
