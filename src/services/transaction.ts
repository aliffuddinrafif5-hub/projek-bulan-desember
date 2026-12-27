
import axios from "axios";
import type { Transaction } from "../types/transaction";

const API_URL = "http://localhost:5000/api/transactions";

const getConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

export const getTransactions = async (): Promise<Transaction[]> => {
  const response = await axios.get(API_URL, getConfig());
  return response.data;
};

export const createTransaction = async (
  data: Omit<Transaction, "id" | "userId">
): Promise<Transaction> => {
  const response = await axios.post(API_URL, data, getConfig());
  return response.data;
};

export const updateTransaction = async (
  id: string | number,
  data: Omit<Transaction, "id" | "userId">
): Promise<Transaction> => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    data,
    getConfig()
  );
  return response.data;
};

export const deleteTransaction = async (
  id: string | number
): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`, getConfig());
};
