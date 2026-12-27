
import axios from "axios";
import type {
  Category,
  CreateCategoryInput,
} from "../types/category";

const API_URL = "http://localhost:3001/categories";

// Mengambil semua kategori
export const getCategories = async (): Promise<Category[]> => {
  const response = await axios.get<Category[]>(API_URL);
  console.log("Data kategori:", response.data);
  return response.data;
};

// Menambahkan kategori
export const createCategory = async (
  data: CreateCategoryInput
): Promise<Category> => {
  const response = await axios.post<Category>(API_URL, data);
  return response.data;
};

// Mengubah kategori
export const updateCategory = async (
  id: string,
  data: CreateCategoryInput
): Promise<Category> => {
  const response = await axios.put<Category>(
    `${API_URL}/${id}`,
    data
  );

  return response.data;
};

// Menghapus kategori
export const deleteCategory = async (
  id: string
): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};
