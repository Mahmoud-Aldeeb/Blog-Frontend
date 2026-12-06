import type { ThunkDispatch, UnknownAction } from "@reduxjs/toolkit";

/**
 * The dispatch this app actually has: thunks and plain actions both work.
 * RootState is filled in as the slices are converted to TypeScript.
 */
export type AppDispatch = ThunkDispatch<unknown, unknown, UnknownAction>;
