import { categoryActions } from "../slices/categorySlice";
import { toast } from "react-toastify";
import { apiErrorMessage } from "../../lib/apiError";
import {
  createCategory as createCategoryRequest,
  deleteCategory as deleteCategoryRequest,
  fetchCategories,
  fetchCategoriesCount,
} from "../../services/categories";
import type { AppThunk } from "../../types";

export interface NewCategory {
  title: string;
}

// Fetch All Categories
export function fetchCategory(): AppThunk {
  return async (dispatch) => {
    try {
      const data = await fetchCategories();

      dispatch(categoryActions.setCategories(data));
    } catch (error) {
      toast.error(apiErrorMessage(error, "Login failed"));
    }
  };
}

export function getCategoriesCount(): AppThunk<Promise<void>> {
  return async (dispatch) => {
    try {
      const data = await fetchCategoriesCount();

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
      const data = await createCategoryRequest(newCategory, getState().auth.user!.token);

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
      const data = await deleteCategoryRequest(categoryId, getState().auth.user!.token);

      dispatch(categoryActions.deleteCategory(data.categoryId));
      toast.success(data.message);
    } catch (error) {
      toast.error(apiErrorMessage(error));
    }
  };
}
