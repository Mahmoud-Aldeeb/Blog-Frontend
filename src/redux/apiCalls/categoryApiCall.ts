import { categoryActions } from "../slices/categorySlice";
import request from "../../utils/request";
import { toast } from "react-toastify";
import { apiErrorMessage } from "../../lib/apiError";
import type { AppThunk, Category } from "../../types";

export interface NewCategory {
  title: string;
}

// Fetch All Categories
export function fetchCategory(): AppThunk {
  return async (dispatch) => {
    try {
      const { data } = await request.get<Category[]>("/api/categories");

      dispatch(categoryActions.setCategories(data));
    } catch (error) {
      toast.error(apiErrorMessage(error, "Login failed"));
    }
  };
}

export function getCategoriesCount(): AppThunk<Promise<void>> {
  return async (dispatch) => {
    try {
      const { data } = await request.get<number>(`/api/categories/count`);

      dispatch(categoryActions.setCategoriesCount(data));
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}

// Create Category
export function createCategory(newCategory: NewCategory): AppThunk {
  return async (dispatch, getState) => {
    try {
      const { data } = await request.post<Category>(
        "/api/categories",
        newCategory,
        {
          headers: {
            Authorization: "Bearer " + getState().auth.user!.token,
          },
        }
      );

      dispatch(categoryActions.addCategory(data));
      toast.success("Category created successfully");
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}

// Delete Category
export function deleteCategory(categoryId: string): AppThunk {
  return async (dispatch, getState) => {
    try {
      const { data } = await request.delete<{
        categoryId: string;
        message: string;
      }>(`/api/categories/${categoryId}`, {
        headers: {
          Authorization: "Bearer " + getState().auth.user!.token,
        },
      });

      dispatch(categoryActions.deleteCategory(data.categoryId));
      toast.success(data.message);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}
