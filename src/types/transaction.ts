
export interface Transaction {
  id: string | number;
  userId: string | number;
  title: string;
  category: string;
  amount: number;
  type: "income" | "expense";
  date: string;
}
