import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type {
  Comment,
  CommentLikePayload,
  CommentState,
  LikesPayload,
} from "../../types";

const initialState: CommentState = {
  comments: [],
  commentLikes: null,
};

const commentSlice = createSlice({
  name: "comment",
  initialState,
  reducers: {
    setComments(state, action: PayloadAction<Comment[]>) {
      state.comments = action.payload;
    },
    deleteComment(state, action: PayloadAction<string>) {
      state.comments = state.comments.filter((c) => c._id !== action.payload);
    },
    setLike(state, action: PayloadAction<LikesPayload>) {
      if (!state.commentLikes) {
        state.commentLikes = { likes: [] };
      }
      state.commentLikes.likes = action.payload.likes;
    },
    /** Reflect a like toggle on the comment in the admin comment list. */
    setCommentLike(state, action: PayloadAction<CommentLikePayload>) {
      const comment = state.comments.find(
        (c) => c._id === action.payload.commentId
      );
      if (comment) comment.likes = action.payload.likes;
    },
  },
});

const commentReducer = commentSlice.reducer;
const commentActions = commentSlice.actions;

export { commentReducer, commentActions };
