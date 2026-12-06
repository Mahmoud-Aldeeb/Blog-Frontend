import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { ProfilePhoto, ProfileState, ProfileUser, User } from "../../types";

const initialState: ProfileState = {
  profile: null,
  loading: false,
  isProfileDeleted: false,
  usersCount: null,
  usersCountAll: null,
  profiles: [],
};

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    setProfile(state, action: PayloadAction<ProfileUser | null>) {
      state.profile = action.payload;
    },
    setProfilePhoto(state, action: PayloadAction<ProfilePhoto>) {
      state.profile!.profilePhoto = action.payload;
    },
    updateProfile(state, action: PayloadAction<ProfileUser>) {
      state.profile = action.payload;
    },
    setLoading(state) {
      state.loading = true;
    },
    clearLoading(state) {
      state.loading = false;
    },
    setIsProfileDeleted(state) {
      state.isProfileDeleted = true;
      state.loading = false;
    },
    clearIsProfileDeleted(state) {
      state.isProfileDeleted = false;
    },
    setUserCount(state, action: PayloadAction<number>) {
      state.usersCount = action.payload;
    },
    setUserCountAll(state, action: PayloadAction<number>) {
      state.usersCountAll = action.payload;
    },
    setProfiles(state, action: PayloadAction<User[]>) {
      state.profiles = action.payload;
    },
  },
});

const profileReducer = profileSlice.reducer;
const profileActions = profileSlice.actions;

export { profileReducer, profileActions };
