import { createSlice } from "@reduxjs/toolkit";
import type { PasswordState } from "../../types";

const initialState: PasswordState = {
  isError: false,
};

const passwordSlice = createSlice({
  name: "password",
  initialState,
  reducers: {
    setError(state) {
      state.isError = true;
    },
  },
});

const passwordReducer = passwordSlice.reducer;
const passwordActions = passwordSlice.actions;

export { passwordActions, passwordReducer };
