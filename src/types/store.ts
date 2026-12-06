import type { ThunkAction, ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";
import type { RootState } from "./state";

/** The dispatch this app actually has: thunks and plain actions both work. */
export type AppDispatch = ThunkDispatch<RootState, unknown, UnknownAction>;

/** A thunk in this app: gets the typed dispatch and the typed state. */
export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  RootState,
  unknown,
  UnknownAction
>;
