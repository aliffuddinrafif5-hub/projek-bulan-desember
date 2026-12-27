
export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  month: string;
}

export type CreateBudgetInput = Omit<Budget, "id">;
