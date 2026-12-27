
import { useEffect, useMemo, useState } from "react";

import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowUpCircle,
  ArrowDownCircle,
  FileDown,
  FileSpreadsheet,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

import Sidebar from "../components/Sidebar";
import { getTransactions } from "../services/transaction";
import type { Transaction } from "../types/transaction";

const CHART_COLORS = [
  "#8B5CF6",
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#EC4899",
];

function Report() {
  const currentMonth = new Date().toISOString().slice(0, 7);

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const formatRupiah = (value: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value);

  // Mengambil data transaksi
  useEffect(() => {
    const loadTransactions = async () => {
      try {
        setLoading(true);
        const data = await getTransactions();
        setTransactions(data);
        setError("");
      } catch {
        setError("Gagal mengambil data laporan.");
      } finally {
        setLoading(false);
      }
    };

    loadTransactions();
  }, []);

  // Filter transaksi berdasarkan bulan
  const monthTransactions = useMemo(
    () =>
      transactions.filter(
        (item) => item.date?.slice(0, 7) === selectedMonth
      ),
    [transactions, selectedMonth]
  );

  const totalIncome = monthTransactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + Number(item.amount), 0);

  const totalExpense = monthTransactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  const balance = totalIncome - totalExpense;

  // Pengeluaran per kategori
  const expenseByCategory = useMemo(() => {
    const result: Record<string, number> = {};

    monthTransactions
      .filter((item) => item.type === "expense")
      .forEach((item) => {
        result[item.category] =
          (result[item.category] || 0) + Number(item.amount);
      });

    return Object.entries(result).sort((a, b) => b[1] - a[1]);
  }, [monthTransactions]);

  const maxExpense = Math.max(
    ...expenseByCategory.map((item) => item[1]),
    1
  );

  // Data grafik 6 bulan
  const monthlyChartData = useMemo(() => {
    const [year, month] = selectedMonth.split("-").map(Number);

    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(year, month - 1 - (5 - index), 1);

      const monthKey = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
      ].join("-");

      const data = transactions.filter(
        (item) => item.date?.slice(0, 7) === monthKey
      );

      return {
        month: date.toLocaleDateString("id-ID", {
          month: "short",
        }),
        income: data
          .filter((item) => item.type === "income")
          .reduce((sum, item) => sum + Number(item.amount), 0),
        expense: data
          .filter((item) => item.type === "expense")
          .reduce((sum, item) => sum + Number(item.amount), 0),
      };
    });
  }, [transactions, selectedMonth]);

  const categoryChartData = expenseByCategory.map(
    ([name, value]) => ({ name, value })
  );

  // EXPORT PDF
  const exportPDF = () => {
    if (monthTransactions.length === 0) {
      alert("Tidak ada transaksi untuk diekspor.");
      return;
    }

    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("FINTRACK - LAPORAN KEUANGAN", 14, 20);

    doc.setFontSize(11);
    doc.text(`Periode: ${selectedMonth}`, 14, 30);
    doc.text(`Total Pemasukan: ${formatRupiah(totalIncome)}`, 14, 40);
    doc.text(`Total Pengeluaran: ${formatRupiah(totalExpense)}`, 14, 48);
    doc.text(`Saldo Bersih: ${formatRupiah(balance)}`, 14, 56);

    autoTable(doc, {
      startY: 65,
      head: [[
        "Nama Transaksi",
        "Kategori",
        "Tanggal",
        "Jenis",
        "Nominal",
      ]],
      body: monthTransactions.map((item) => [
        item.title,
        item.category,
        item.date,
        item.type === "income" ? "Pemasukan" : "Pengeluaran",
        formatRupiah(Number(item.amount)),
      ]),
      styles: {
        fontSize: 9,
      },
      headStyles: {
        fillColor: [79, 70, 229],
      },
    });

    doc.save(`FinTrack-Laporan-${selectedMonth}.pdf`);
  };

  // EXPORT EXCEL
  const exportExcel = () => {
    if (monthTransactions.length === 0) {
      alert("Tidak ada transaksi untuk diekspor.");
      return;
    }

    const transactionData = monthTransactions.map((item) => ({
      "Nama Transaksi": item.title,
      Kategori: item.category,
      Tanggal: item.date,
      Jenis:
        item.type === "income" ? "Pemasukan" : "Pengeluaran",
      Nominal: Number(item.amount),
    }));

    const summaryData = [
      { Keterangan: "Periode", Nominal: selectedMonth },
      { Keterangan: "Total Pemasukan", Nominal: totalIncome },
      { Keterangan: "Total Pengeluaran", Nominal: totalExpense },
      { Keterangan: "Saldo Bersih", Nominal: balance },
    ];

    const workbook = XLSX.utils.book_new();

    const transactionSheet =
      XLSX.utils.json_to_sheet(transactionData);

    const summarySheet =
      XLSX.utils.json_to_sheet(summaryData);

    XLSX.utils.book_append_sheet(
      workbook,
      transactionSheet,
      "Transaksi"
    );

    XLSX.utils.book_append_sheet(
      workbook,
      summarySheet,
      "Ringkasan"
    );

    XLSX.writeFile(
      workbook,
      `FinTrack-Laporan-${selectedMonth}.xlsx`
    );
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main report-page">
        <header className="report-header">
          <div>
            <span className="report-eyebrow">
              FINTRACK / ANALISIS
            </span>
            <h1>Laporan Keuangan</h1>
            <p>Pantau pemasukan dan pengeluaran keuanganmu.</p>
          </div>

          <div className="report-export-buttons">
            <button
              className="export-button export-pdf"
              onClick={exportPDF}
            >
              <FileDown size={18} />
              Export PDF
            </button>

            <button
              className="export-button export-excel"
              onClick={exportExcel}
            >
              <FileSpreadsheet size={18} />
              Export Excel
            </button>
          </div>
        </header>

        <section className="report-filter">
          <label htmlFor="report-month">Periode Laporan</label>
          <input
            id="report-month"
            type="month"
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
          />
        </section>

        {loading ? (
          <p>Memuat laporan...</p>
        ) : error ? (
          <p className="report-error">{error}</p>
        ) : (
          <>
            <section className="report-summary">
              <article className="report-card">
                <div className="report-card-icon income-icon">
                  <ArrowUpCircle />
                </div>
                <span>Total Pemasukan</span>
                <h2>{formatRupiah(totalIncome)}</h2>
                <small>
                  <TrendingUp size={15} />
                  Pemasukan bulan ini
                </small>
              </article>

              <article className="report-card">
                <div className="report-card-icon expense-icon">
                  <ArrowDownCircle />
                </div>
                <span>Total Pengeluaran</span>
                <h2>{formatRupiah(totalExpense)}</h2>
                <small>
                  <TrendingDown size={15} />
                  Pengeluaran bulan ini
                </small>
              </article>

              <article className="report-card">
                <div className="report-card-icon balance-icon">
                  <Wallet />
                </div>
                <span>Saldo Bersih</span>
                <h2>{formatRupiah(balance)}</h2>
                <small>Pemasukan dikurangi pengeluaran</small>
              </article>
            </section>

            {/* GRAFIK */}
            <div className="report-chart-grid">
              <section className="report-section report-chart-card">
                <h2>Arus Keuangan</h2>
                <p>Perbandingan pemasukan dan pengeluaran 6 bulan.</p>

                <div className="report-chart">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={monthlyChartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#334155"
                      />
                      <XAxis dataKey="month" stroke="#94A3B8" />
                      <YAxis
                        stroke="#94A3B8"
                        tickFormatter={(value) => `${value / 1000}k`}
                      />
                      <Tooltip
                        formatter={(value) =>
                          formatRupiah(Number(value))
                        }
                      />
                      <Legend />
                      <Bar
                        dataKey="income"
                        name="Pemasukan"
                        fill="#10B981"
                        radius={[5, 5, 0, 0]}
                      />
                      <Bar
                        dataKey="expense"
                        name="Pengeluaran"
                        fill="#EF4444"
                        radius={[5, 5, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="report-section report-chart-card">
                <h2>Pengeluaran per Kategori</h2>
                <p>Distribusi pengeluaran berdasarkan kategori.</p>

                {categoryChartData.length === 0 ? (
                  <p>Belum ada data pengeluaran.</p>
                ) : (
                  <div className="report-chart">
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={categoryChartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label
                        >
                          {categoryChartData.map((item, index) => (
                            <Cell
                              key={item.name}
                              fill={
                                CHART_COLORS[
                                  index % CHART_COLORS.length
                                ]
                              }
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) =>
                            formatRupiah(Number(value))
                          }
                        />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </section>
            </div>

            {/* PROGRESS KATEGORI */}
            <section className="report-section">
              <div className="report-section-header">
                <div>
                  <h2>Pengeluaran Berdasarkan Kategori</h2>
                  <p>Kategori dengan pengeluaran terbesar.</p>
                </div>
              </div>

              {expenseByCategory.length === 0 ? (
                <p>Belum ada pengeluaran pada bulan ini.</p>
              ) : (
                <div className="report-category-list">
                  {expenseByCategory.map(([category, amount]) => (
                    <div
                      className="report-category-item"
                      key={category}
                    >
                      <div className="report-category-info">
                        <strong>{category}</strong>
                        <span>{formatRupiah(amount)}</span>
                      </div>

                      <div className="report-progress">
                        <div
                          style={{
                            width: `${(amount / maxExpense) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* TABEL TRANSAKSI */}
            <section className="report-section">
              <div className="report-section-header">
                <div>
                  <h2>Riwayat Transaksi</h2>
                  <p>Semua transaksi pada periode terpilih.</p>
                </div>
              </div>

              {monthTransactions.length === 0 ? (
                <p>Belum ada transaksi pada bulan ini.</p>
              ) : (
                <div className="report-table-wrapper">
                  <table className="report-table">
                    <thead>
                      <tr>
                        <th>Nama</th>
                        <th>Kategori</th>
                        <th>Tanggal</th>
                        <th>Jenis</th>
                        <th>Nominal</th>
                      </tr>
                    </thead>

                    <tbody>
                      {monthTransactions.map((item) => (
                        <tr key={item.id}>
                          <td>{item.title}</td>
                          <td>{item.category}</td>
                          <td>{item.date}</td>
                          <td>
                            <span
                              className={
                                item.type === "income"
                                  ? "report-income-label"
                                  : "report-expense-label"
                              }
                            >
                              {item.type === "income"
                                ? "Pemasukan"
                                : "Pengeluaran"}
                            </span>
                          </td>
                          <td>
                            {formatRupiah(Number(item.amount))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default Report;
