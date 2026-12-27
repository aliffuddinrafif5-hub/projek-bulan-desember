
import axios from "axios";
import type { Budget, CreateBudgetInput } from "../types/budget";

const API_URL = "http://localhost:3001/budgets";

export const getBudgets = async (): Promise<Budget[]> => {
  const response = await axios.get<Budget[]>(API_URL);
  return response.data;
};

export const createBudget = async (
  data: CreateBudgetInput
): Promise<Budget> => {
  const response = await axios.post<Budget>(API_URL, data);
  return response.data;
};

export const updateBudget = async (
  id: string,
  data: CreateBudgetInput
): Promise<Budget> => {
  const response = await axios.put<Budget>(`${API_URL}/${id}`, data);
  return response.data;
};

export const deleteBudget = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};
