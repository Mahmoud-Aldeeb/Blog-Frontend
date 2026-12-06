import { authConfig, http } from "./http";
import type { Category } from "../types";

export interface NewCategory {
  title: string;
}

export const fetchCategories = async (): Promise<Category[]> => {
  const { data } = await http.get<Category[]>("/api/categories");
  return data;
};

export const fetchCategoriesCount = async (): Promise<number> => {
  const { data } = await http.get<number>("/api/categories/count");
  return data;
};

export const createCategory = async (category: NewCategory, token: string): Promise<Category> => {
  const { data } = await http.post<Category>("/api/categories", category, authConfig(token));
  return data;
};

export const deleteCategory = async (
  id: string,
  token: string
): Promise<{ categoryId: string; message: string }> => {
  const { data } = await http.delete<{ categoryId: string; message: string }>(
    `/api/categories/${id}`,
    authConfig(token)
  );
  return data;
};
