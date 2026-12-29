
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

const theme = {
  background: "#0B1120",
  card: "#151F32",
  cardInner: "#111C30",
  border: "#263449",
  text: "#F1F5F9",
  secondary: "#94A3B8",
  green: "#34D399",
  red: "#FB7185",
  blue: "#60A5FA",
};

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

  // Format Rupiah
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

  // Style kartu
  const cardStyle = {
    background: theme.card,
    border: `1px solid ${theme.border}`,
    borderRadius: "18px",
    padding: "24px",
    marginBottom: "22px",
    boxSizing: "border-box" as const,
  };

  const headingStyle = {
    color: theme.text,
    fontSize: "18px",
    fontWeight: 700,
    margin: "0 0 8px",
  };

  const descriptionStyle = {
    color: theme.secondary,
    fontSize: "13px",
    margin: 0,
  };

  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />

        <main style={{
          flex: 1,
          minWidth: 0,
          minHeight: "100vh",
          background: theme.background,
          padding: "35px",
          color: theme.text,
          boxSizing: "border-box",
        }}>
          <p style={{ color: theme.secondary }}>
            Memuat data dashboard...
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main style={{
        flex: 1,
        minWidth: 0,
        minHeight: "100vh",
        padding: "32px",
        background: theme.background,
        color: theme.text,
        boxSizing: "border-box",
      }}>
        <div style={{
          maxWidth: "1250px",
          margin: "0 auto",
        }}>

          {/* HEADER */}
          <header style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
            marginBottom: "28px",
          }}>
            <div>
              <p style={{
                color: theme.green,
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "2px",
                margin: "0 0 9px",
              }}>
                VELTRI FINANCIAL OVERVIEW
              </p>

              <h1 style={{
                fontSize: "30px",
                fontWeight: 800,
                margin: 0,
                color: theme.text,
                letterSpacing: "-1px",
              }}>
                Dashboard
              </h1>

              <p style={{
                color: theme.secondary,
                fontSize: "14px",
                marginTop: "9px",
              }}>
                Selamat datang kembali, {userName}!
              </p>
            </div>

            <div style={{
              padding: "11px 16px",
              background: "rgba(16,185,129,0.12)",
              border: "1px solid rgba(16,185,129,0.25)",
              borderRadius: "30px",
              color: theme.green,
              fontSize: "12px",
              fontWeight: 700,
            }}>
              ● PERSONAL FINANCE
            </div>
          </header>

          {/* ERROR */}
          {error && (
            <div style={{
              padding: "14px",
              marginBottom: "20px",
              borderRadius: "12px",
              background: "rgba(251,113,133,0.12)",
              border: "1px solid rgba(251,113,133,0.25)",
              color: theme.red,
              fontSize: "13px",
            }}>
              {error}
            </div>
          )}

          {/* SUMMARY */}
          <section style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "17px",
            marginBottom: "24px",
          }}>
            {[
              {
                title: "Total Saldo",
                amount: balance,
                color: theme.blue,
                icon: "◈",
              },
              {
                title: "Total Pemasukan",
                amount: income,
                color: theme.green,
                icon: "↗",
              },
              {
                title: "Total Pengeluaran",
                amount: expense,
                color: theme.red,
                icon: "↘",
              },
            ].map((item) => (
              <div
                key={item.title}
                style={{
                  background: theme.card,
                  border: `1px solid ${theme.border}`,
                  borderRadius: "17px",
                  padding: "22px",
                  minWidth: 0,
                }}
              >
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}>
                  <p style={{
                    color: theme.secondary,
                    fontSize: "13px",
                    margin: 0,
                  }}>
                    {item.title}
                  </p>

                  <span style={{
                    width: "38px",
                    height: "38px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "11px",
                    background: `${item.color}18`,
                    color: item.color,
                    fontSize: "21px",
                  }}>
                    {item.icon}
                  </span>
                </div>

                <h2 style={{
                  color: item.color,
                  fontSize: "clamp(19px, 2vw, 25px)",
                  margin: "19px 0 0",
                  overflowWrap: "anywhere",
                }}>
                  {formatRupiah(item.amount)}
                </h2>
              </div>
            ))}
          </section>

          {/* MONTHLY SUMMARY */}
          <section style={cardStyle}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "15px",
              marginBottom: "22px",
            }}>
              <div>
                <h2 style={headingStyle}>Ringkasan Bulanan</h2>
                <p style={descriptionStyle}>
                  Pantau pemasukan dan pengeluaran keuanganmu.
                </p>
              </div>

              <input
                type="month"
                value={selectedMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
                style={{
                  padding: "11px 13px",
                  borderRadius: "10px",
                  background: theme.cardInner,
                  border: `1px solid ${theme.border}`,
                  color: theme.text,
                  outline: "none",
                  colorScheme: "dark",
                }}
              />
            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "15px",
            }}>
              <div style={{
                background: "rgba(16,185,129,0.09)",
                border: "1px solid rgba(16,185,129,0.2)",
                borderRadius: "14px",
                padding: "20px",
              }}>
                <p style={{
                  color: theme.secondary,
                  fontSize: "12px",
                  margin: 0,
                }}>
                  Pemasukan Bulan Ini
                </p>

                <h2 style={{
                  color: theme.green,
                  fontSize: "23px",
                  margin: "12px 0 0",
                  overflowWrap: "anywhere",
                }}>
                  {formatRupiah(monthlyIncome)}
                </h2>
              </div>

              <div style={{
                background: "rgba(251,113,133,0.09)",
                border: "1px solid rgba(251,113,133,0.2)",
                borderRadius: "14px",
                padding: "20px",
              }}>
                <p style={{
                  color: theme.secondary,
                  fontSize: "12px",
                  margin: 0,
                }}>
                  Pengeluaran Bulan Ini
                </p>

                <h2 style={{
                  color: theme.red,
                  fontSize: "23px",
                  margin: "12px 0 0",
                  overflowWrap: "anywhere",
                }}>
                  {formatRupiah(monthlyExpense)}
                </h2>
              </div>
            </div>
          </section>

          {/* FINANCIAL CHART */}
          <section style={cardStyle}>
            <div style={{ marginBottom: "25px" }}>
              <h2 style={headingStyle}>Grafik Keuangan</h2>
              <p style={descriptionStyle}>
                Perbandingan pemasukan dan pengeluaran enam bulan terakhir.
              </p>
            </div>

            <div style={{
              width: "100%",
              height: 320,
              minWidth: 0,
            }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyChartData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={theme.border}
                    vertical={false}
                  />

                  <XAxis
                    dataKey="month"
                    stroke={theme.secondary}
                    tick={{ fill: theme.secondary, fontSize: 11 }}
                    axisLine={{ stroke: theme.border }}
                    tickLine={false}
                  />

                  <YAxis
                    stroke={theme.secondary}
                    tick={{ fill: theme.secondary, fontSize: 10 }}
                    tickFormatter={(value) =>
                      `${(value / 1000000).toFixed(1)}jt`
                    }
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      background: theme.card,
                      border: `1px solid ${theme.border}`,
                      borderRadius: "12px",
                      color: theme.text,
                    }}
                    labelStyle={{ color: theme.text }}
                    formatter={(value) => formatRupiah(Number(value))}
                  />

                  <Legend
                    wrapperStyle={{
                      color: theme.secondary,
                      fontSize: "12px",
                      paddingTop: "12px",
                    }}
                  />

                  <Bar
                    dataKey="pemasukan"
                    name="Pemasukan"
                    fill={theme.green}
                    radius={[5, 5, 0, 0]}
                    maxBarSize={42}
                  />

                  <Bar
                    dataKey="pengeluaran"
                    name="Pengeluaran"
                    fill={theme.red}
                    radius={[5, 5, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* RECENT TRANSACTIONS */}
          <section style={cardStyle}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              marginBottom: "22px",
            }}>
              <div>
                <h2 style={headingStyle}>Riwayat Transaksi</h2>
                <p style={descriptionStyle}>
                  Lima aktivitas keuangan terakhirmu.
                </p>
              </div>

              <span style={{
                padding: "8px 12px",
                borderRadius: "20px",
                background: "rgba(16,185,129,0.1)",
                color: theme.green,
                fontSize: "11px",
                fontWeight: 700,
              }}>
                {recentTransactions.length} TRANSAKSI
              </span>
            </div>

            {recentTransactions.length === 0 ? (
              <div style={{
                textAlign: "center",
                padding: "42px 20px",
                background: theme.cardInner,
                border: `1px dashed ${theme.border}`,
                borderRadius: "14px",
              }}>
                <div style={{
                  fontSize: "32px",
                  marginBottom: "12px",
                  color: theme.secondary,
                }}>
                  ◇
                </div>

                <h3 style={{
                  color: theme.text,
                  fontSize: "15px",
                  margin: 0,
                }}>
                  Belum Ada Transaksi
                </h3>

                <p style={{
                  color: theme.secondary,
                  fontSize: "12px",
                  marginTop: "8px",
                }}>
                  Transaksi yang kamu tambahkan akan muncul di sini.
                </p>
              </div>
            ) : (
              <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}>
                {recentTransactions.map((transaction) => {
                  const isIncome = transaction.type === "income";

                  return (
                    <div
                      key={transaction.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "15px",
                        padding: "18px",
                        background: theme.cardInner,
                        border: `1px solid ${theme.border}`,
                        borderRadius: "14px",
                        transition: "background 0.2s",
                      }}
                    >
                      {/* TRANSACTION INFO */}
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "14px",
                        minWidth: 0,
                        flex: "1 1 200px",
                      }}>
                        <div style={{
                          width: "45px",
                          height: "45px",
                          minWidth: "45px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          borderRadius: "13px",
                          background: isIncome
                            ? "rgba(16,185,129,0.12)"
                            : "rgba(251,113,133,0.12)",
                          color: isIncome ? theme.green : theme.red,
                          fontSize: "22px",
                          fontWeight: 800,
                        }}>
                          {isIncome ? "↗" : "↘"}
                        </div>

                        <div style={{ minWidth: 0 }}>
                          <h3 style={{
                            color: theme.text,
                            fontSize: "14px",
                            fontWeight: 700,
                            margin: 0,
                            overflowWrap: "anywhere",
                          }}>
                            {transaction.title}
                          </h3>

                          <p style={{
                            color: theme.secondary,
                            fontSize: "12px",
                            margin: "7px 0",
                          }}>
                            {transaction.category} • {transaction.date}
                          </p>

                          <span style={{
                            display: "inline-block",
                            padding: "5px 9px",
                            borderRadius: "20px",
                            background: isIncome
                              ? "rgba(16,185,129,0.12)"
                              : "rgba(251,113,133,0.12)",
                            color: isIncome ? theme.green : theme.red,
                            fontSize: "10px",
                            fontWeight: 700,
                            letterSpacing: "0.5px",
                          }}>
                            {isIncome ? "PEMASUKAN" : "PENGELUARAN"}
                          </span>
                        </div>
                      </div>

                      {/* TRANSACTION AMOUNT */}
                      <div style={{
                        textAlign: "right",
                        marginLeft: "auto",
                      }}>
                        <strong style={{
                          display: "block",
                          color: isIncome ? theme.green : theme.red,
                          fontSize: "17px",
                          fontWeight: 800,
                          overflowWrap: "anywhere",
                        }}>
                          {isIncome ? "+" : "-"}
                          {formatRupiah(Number(transaction.amount))}
                        </strong>

                        <p style={{
                          color: theme.secondary,
                          fontSize: "10px",
                          margin: "6px 0 0",
                        }}>
                          {isIncome ? "Uang masuk" : "Uang keluar"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* FOOTER */}
          <footer style={{
            textAlign: "center",
            color: "#64748B",
            fontSize: "11px",
            padding: "10px 0 20px",
          }}>
            VELTRI · Personal Finance Manager
          </footer>

        </div>
      </main>
    </div>
  );
}

export default Dashboard;
