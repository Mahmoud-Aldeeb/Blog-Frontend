import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type {
  Comment,
  CommentLikePayload,
  LikesPayload,
  Post,
  PostState,
} from "../../types";

const initialState: PostState = {
  posts: [],
  postsCount: null,
  postsCate: [],
  loading: false,
  error: null,
  isPostCreated: false,
  post: null,
};

const postSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    setPosts(state, action: PayloadAction<Post[]>) {
      state.posts = action.payload;
    },
    setPostsCount(state, action: PayloadAction<number>) {
      state.postsCount = action.payload;
    },
    setPostsCate(state, action: PayloadAction<Post[]>) {
      state.postsCate = action.payload;
    },
    setLoading(state) {
      state.loading = true;
    },
    clearLoading(state) {
      state.loading = false;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
      state.loading = false;
    },
    clearError(state) {
      state.error = null;
    },
    setIsPostsCreated(state) {
      state.isPostCreated = true;
      state.loading = false;
    },
    clearIsPostCreated(state) {
      state.isPostCreated = false;
    },
    setPost(state, action: PayloadAction<Post | null>) {
      state.post = action.payload;
    },
    setLike(state, action: PayloadAction<LikesPayload>) {
      state.post!.likes = action.payload.likes;
    },
    /** Reflect a like toggle on one of the open post's comments. */
    setCommentLike(state, action: PayloadAction<CommentLikePayload>) {
      const comment = (state.post?.comments || []).find(
        (c) => c._id === action.payload.commentId
      );
      if (comment) comment.likes = action.payload.likes;
    },
    deletePost(state, action: PayloadAction<string>) {
      state.posts = state.posts.filter((post) => post._id !== action.payload);
    },
    addCommentToPost(state, action: PayloadAction<Comment>) {
      if (!state.post!.comments) state.post!.comments = [];
      state.post!.comments.push(action.payload);
    },
    updateCommentPost(state, action: PayloadAction<Comment>) {
      state.post!.comments = (state.post!.comments || []).map((comment) =>
        comment._id === action.payload._id ? action.payload : comment
      );
    },
    deleteCommentFromPost(state, action: PayloadAction<string>) {
      state.post!.comments = (state.post!.comments || []).filter(
        (comment) =>
          comment._id !== action.payload && comment.parentId !== action.payload
      );
    },
  },
});

const postReducer = postSlice.reducer;
const postActions = postSlice.actions;

export { postReducer, postActions };
