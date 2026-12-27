
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import type { Transaction } from "../types/transaction";

function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  // Informasi pengguna
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userName = user.name || "Pengguna";

  // Mengambil data transaksi dari backend
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await axios.get<Transaction[]>(
          "http://localhost:5000/api/transactions",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setTransactions(response.data);
        setError("");
      } catch (err) {
        console.error("Gagal mengambil transaksi:", err);
        setError("Gagal memuat data transaksi.");
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  // Format mata uang Rupiah
  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Total pemasukan
  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + Number(item.amount), 0);

  // Total pengeluaran
  const expense = transactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  // Total saldo
  const balance = income - expense;

  // Transaksi berdasarkan bulan
  const monthlyTransactions = transactions.filter(
    (item) => item.date?.slice(0, 7) === selectedMonth
  );

  // Pemasukan bulanan
  const monthlyIncome = monthlyTransactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + Number(item.amount), 0);

  // Pengeluaran bulanan
  const monthlyExpense = monthlyTransactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  // Grafik enam bulan terakhir
  const monthlyChartData = useMemo(() => {
    const result: {
      month: string;
      pemasukan: number;
      pengeluaran: number;
    }[] = [];

    const currentDate = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - i,
        1
      );

      const monthKey = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
      ].join("-");

      const monthTransactions = transactions.filter(
        (item) => item.date?.slice(0, 7) === monthKey
      );

      const pemasukan = monthTransactions
        .filter((item) => item.type === "income")
        .reduce((total, item) => total + Number(item.amount), 0);

      const pengeluaran = monthTransactions
        .filter((item) => item.type === "expense")
        .reduce((total, item) => total + Number(item.amount), 0);

      result.push({
        month: date.toLocaleDateString("id-ID", {
          month: "short",
          year: "2-digit",
        }),
        pemasukan,
        pengeluaran,
      });
    }

    return result;
  }, [transactions]);

  // Lima transaksi terbaru
  const recentTransactions = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <main className="dashboard-content">
          <p>Memuat data dashboard...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-content">
        {/* Header */}
        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Selamat datang kembali, {userName}!</p>
          </div>
        </header>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* Ringkasan Keuangan */}
        <section className="summary-grid">
          <div className="summary-card">
            <p>Total Saldo</p>
            <h2>{formatRupiah(balance)}</h2>
          </div>

          <div className="summary-card">
            <p>Total Pemasukan</p>
            <h2>{formatRupiah(income)}</h2>
          </div>

          <div className="summary-card">
            <p>Total Pengeluaran</p>
            <h2>{formatRupiah(expense)}</h2>
          </div>
        </section>

        {/* Ringkasan Bulanan */}
        <section className="transaction-card monthly-summary">
          <div className="monthly-header">
            <div>
              <h2>Ringkasan Bulanan</h2>
              <p>Pantau pemasukan dan pengeluaran keuanganmu.</p>
            </div>

            <input
              type="month"
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
              className="month-input"
            />
          </div>

          <div className="monthly-cards">
            <div className="monthly-card income-card">
              <p>Total Pemasukan</p>
              <h2>{formatRupiah(monthlyIncome)}</h2>
            </div>

            <div className="monthly-card expense-card">
              <p>Total Pengeluaran</p>
              <h2>{formatRupiah(monthlyExpense)}</h2>
            </div>
          </div>
        </section>

        {/* Grafik Keuangan */}
        <section className="transaction-card chart-section">
          <h2>Grafik Keuangan</h2>
          <p>Perbandingan pemasukan dan pengeluaran enam bulan terakhir.</p>

          <div style={{ width: "100%", height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChartData}>
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="month" />

                <YAxis
                  tickFormatter={(value) =>
                    `${(value / 1000000).toFixed(1)}jt`
                  }
                />

                <Tooltip
                  formatter={(value) => formatRupiah(Number(value))}
                />

                <Legend />

                <Bar
                  dataKey="pemasukan"
                  name="Pemasukan"
                  fill="#22c55e"
                  radius={[5, 5, 0, 0]}
                />

                <Bar
                  dataKey="pengeluaran"
                  name="Pengeluaran"
                  fill="#ef4444"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Transaksi Terbaru */}
        <section className="transaction-card recent-section">
          <h2>Transaksi Terbaru</h2>

          {recentTransactions.length === 0 ? (
            <p>Belum ada transaksi.</p>
          ) : (
            <div className="recent-list">
              {recentTransactions.map((transaction) => (
                <div
                  className="transaction-item"
                  key={transaction.id}
                >
                  <div>
                    <h3>{transaction.title}</h3>
                    <p>
                      {transaction.category} • {transaction.date}
                    </p>
                  </div>

                  <strong
                    className={
                      transaction.type === "income"
                        ? "income-text"
                        : "expense-text"
                    }
                  >
                    {transaction.type === "income" ? "+" : "-"}
                    {formatRupiah(Number(transaction.amount))}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
