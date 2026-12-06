import { postActions } from "../slices/postSlice";
import request from "../../utils/request";
import { toast } from "react-toastify";

// Fetch Posts Based on Page Number
export function fetchPosts(pageNumber) {
  return async (dispatch) => {
    try {
      dispatch(postActions.clearError());
      const { data } = await request.get(`/api/posts?pageNumber=${pageNumber}`);

      dispatch(postActions.setPosts(data));
    } catch (error) {
      dispatch(
        postActions.setError(error.response?.data?.message || "load-failed")
      );
      toast.error(error.response?.data?.message);
    }
  };
}
// Get Posts Count
export function getPostsCount(pageNumber) {
  return async (dispatch) => {
    try {
      const { data } = await request.get(`/api/posts/count`);

      dispatch(postActions.setPostsCount(data));
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };
}

// Fetch Posts Based on Category
export function fetchPostsBasedOnCategory(category) {
  return async (dispatch) => {
    try {
      const { data } = await request.get(`/api/posts?category=${category}`);

      dispatch(postActions.setPostsCate(data));
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };
}

// create post
export function createPost(newPost, options = {}) {
  return async (dispatch, getState) => {
    try {
      dispatch(postActions.setLoading());
      await request.post(`/api/posts`, newPost, {
        headers: {
          Authorization: `Bearer ${getState().auth.user.token}`,
          "Content-Type": "multipart/form-data",
        },
        onUploadProgress: options.onProgress
          ? (event) => {
              const total = event.total || 0;
              if (!total) return;
              options.onProgress(
                Math.min(100, Math.round((event.loaded * 100) / total))
              );
            }
          : undefined,
      });

      dispatch(postActions.setIsPostsCreated());
      setTimeout(() => {
        dispatch(postActions.clearIsPostCreated());
      }, 2000);
    } catch (error) {
      toast.error(error.response?.data?.message);
      dispatch(postActions.clearLoading());
      if (options.onError) options.onError(error.response?.data?.message);
    }
  };
}

// Fetch Single Post
export function fetchSinglePost(postId) {
  return async (dispatch) => {
    try {
      const { data } = await request.get(`/api/posts/${postId}`);

      dispatch(postActions.setPost(data));
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };
}

// toggle like post
export function toggleLikePost(postId) {
  return async (dispatch, getState) => {
    try {
      const { data } = await request.put(
        `/api/posts/like/${postId}`,
        {},
        {
          headers: {
            Authorization: "Bearer " + getState().auth.user.token,
          },
        }
      );

      dispatch(postActions.setLike(data));
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };
}

// Update Post Image
export function updatePostImage(newImage, postId) {
  return async (dispatch, getState) => {
    try {
      await request.put(`/api/posts/upload-image/${postId}`, newImage, {
        headers: {
          Authorization: "Bearer " + getState().auth.user.token,
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Post image updated successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };
}

// Update Post
export function updatePost(newPost, postId) {
  return async (dispatch, getState) => {
    try {
      const { data } = await request.put(`/api/posts/${postId}`, newPost, {
        headers: {
          Authorization: "Bearer " + getState().auth.user.token,
        },
      });
      dispatch(postActions.setPost(data));

      toast.success("Post updated successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };
}

// Delete Post
export function deletePost(postId) {
  return async (dispatch, getState) => {
    try {
      const { data } = await request.delete(`/api/posts/${postId}`, {
        headers: {
          Authorization: "Bearer " + getState().auth.user.token,
        },
      });
      dispatch(postActions.deletePost(data.postId));

      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };
}

// Get All Post
export function getAllPosts(pageNumber) {
  return async (dispatch) => {
    try {
      const { data } = await request.get(`/api/posts`);

      dispatch(postActions.setPosts(data));
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };
}
