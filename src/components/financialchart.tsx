
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import type { Transaction } from "../types/transaction";

interface FinancialChartProps {
  transactions: Transaction[];
}

function FinancialChart({ transactions }: FinancialChartProps) {
  const chartData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - index));

    const month = date.getMonth();
    const year = date.getFullYear();

    const monthTransactions = transactions.filter((item) => {
      const transactionDate = new Date(`${item.date}T00:00:00`);

      return (
        transactionDate.getMonth() === month &&
        transactionDate.getFullYear() === year
      );
    });

    return {
      month: date.toLocaleDateString("id-ID", { month: "short" }),
      pemasukan: monthTransactions
        .filter((item) => item.type === "income")
        .reduce((total, item) => total + item.amount, 0),
      pengeluaran: monthTransactions
        .filter((item) => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0),
    };
  });

  return (
    <section className="chart-card">
      <h2>Statistik Keuangan</h2>
      <p>Perbandingan pemasukan dan pengeluaran selama 6 bulan.</p>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip
              formatter={(value) =>
                `Rp ${Number(value).toLocaleString("id-ID")}`
              }
            />
            <Legend />
            <Bar
              dataKey="pemasukan"
              fill="#2563eb"
              radius={[5, 5, 0, 0]}
            />
            <Bar
              dataKey="pengeluaran"
              fill="#f87171"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default FinancialChart;
