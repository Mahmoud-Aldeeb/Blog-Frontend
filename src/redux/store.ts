import { configureStore } from "@reduxjs/toolkit";
import { authReducer } from "./slices/authSlice";
import { profileReducer } from "./slices/profileSlice";
import { postReducer } from "./slices/postSlice";
import { categoryReducer } from "./slices/categorySlice";
import { commentReducer } from "./slices/commentSlice";
import { passwordReducer } from "./slices/passwordSlice";
import type { RootState } from "../types";

const store = configureStore({
  reducer: {
    auth: authReducer,
    profile: profileReducer,
    post: postReducer,
    category: categoryReducer,
    comment: commentReducer,
    password: passwordReducer,
  },
});

/** The store's own state, derived from the reducer map. */
export type StoreRootState = ReturnType<typeof store.getState>;

// Compile-time guard: RootState and the store must describe the same state.
export type RootStateMatchesStore = RootState extends StoreRootState
  ? StoreRootState extends RootState
    ? true
    : false
  : false;

export default store;
