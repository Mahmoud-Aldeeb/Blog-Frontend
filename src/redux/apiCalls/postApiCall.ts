import { postActions } from "../slices/postSlice";
import { toast } from "react-toastify";
import { apiErrorMessage } from "../../lib/apiError";
import {
  createPost as createPostRequest,
  deletePost as deletePostRequest,
  fetchAllPosts,
  fetchPost,
  fetchPostsCount,
  fetchPostsPage,
  togglePostLike,
  updatePost as updatePostRequest,
  updatePostImage as updatePostImageRequest,
} from "../../services/posts";
import type { AppThunk } from "../../types";

export interface CreatePostOptions {
  onProgress?: (percent: number) => void;
  onError?: (message?: string) => void;
}

// Fetch Posts Based on Page Number
export function fetchPosts(pageNumber: number): AppThunk {
  return async (dispatch) => {
    try {
      dispatch(postActions.clearError());
      const data = await fetchPostsPage({ pageNumber });

      dispatch(postActions.setPosts(data));
    } catch (error) {
      dispatch(postActions.setError(apiErrorMessage(error, "load-failed")));
      toast.error(apiErrorMessage(error));
    }
  };
}

// Get Posts Count
export function getPostsCount(pageNumber?: number): AppThunk<Promise<void>> {
  return async (dispatch) => {
    try {
      const data = await fetchPostsCount();

      dispatch(postActions.setPostsCount(data));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}

// Fetch Posts Based on Category
export function fetchPostsBasedOnCategory(category: string): AppThunk {
  return async (dispatch) => {
    try {
      const data = await fetchPostsPage({ category });

      dispatch(postActions.setPostsCate(data));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}

// create post
export function createPost(
  newPost: FormData,
  options: CreatePostOptions = {}
): AppThunk {
  return async (dispatch, getState) => {
    try {
      dispatch(postActions.setLoading());
      await createPostRequest(newPost, getState().auth.user!.token, options.onProgress);

      dispatch(postActions.setIsPostsCreated());
      setTimeout(() => {
        dispatch(postActions.clearIsPostCreated());
      }, 2000);
    } catch (error) {
      const message = apiErrorMessage(error);
      toast.error(message);
      dispatch(postActions.clearLoading());
      if (options.onError) options.onError(message);
    }
  };
}

// Fetch Single Post
export function fetchSinglePost(postId: string): AppThunk {
  return async (dispatch) => {
    try {
      const data = await fetchPost(postId);

      dispatch(postActions.setPost(data));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}

// toggle like post
export function toggleLikePost(postId: string): AppThunk {
  return async (dispatch, getState) => {
    try {
      const data = await togglePostLike(postId, getState().auth.user!.token);

      dispatch(postActions.setLike(data));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}

// Update Post Image
export function updatePostImage(newImage: FormData, postId: string): AppThunk {
  return async (dispatch, getState) => {
    try {
      await updatePostImageRequest(newImage, postId, getState().auth.user!.token);

      toast.success("Post image updated successfully!");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}

export interface UpdatePostPayload {
  title: string;
  description: string;
  excerpt?: string;
  category: string;
}

// Update Post
export function updatePost(newPost: UpdatePostPayload, postId: string): AppThunk {
  return async (dispatch, getState) => {
    try {
      const data = await updatePostRequest(newPost, postId, getState().auth.user!.token);
      dispatch(postActions.setPost(data));

      toast.success("Post updated successfully!");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}

// Delete Post
export function deletePost(postId: string): AppThunk {
  return async (dispatch, getState) => {
    try {
      const data = await deletePostRequest(postId, getState().auth.user!.token);
      dispatch(postActions.deletePost(data.postId));

      toast.success(data.message);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}

// Get All Post
export function getAllPosts(pageNumber?: number): AppThunk {
  return async (dispatch) => {
    try {
      const data = await fetchAllPosts();

      dispatch(postActions.setPosts(data));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}
