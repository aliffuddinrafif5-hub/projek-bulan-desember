
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent, CSSProperties } from "react";
import Sidebar from "../components/Sidebar";

import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "../services/transaction";

import { getCategories } from "../services/category";

import type { Transaction } from "../types/transaction";
import type { Category } from "../types/category";

type TransactionInput = Omit<Transaction, "id" | "userId">;

const initialForm: TransactionInput = {
  title: "",
  category: "",
  amount: 0,
  type: "expense",
  date: new Date().toISOString().slice(0, 10),
};

interface TransactionFilterProps {
  filterType: string;
  setFilterType: (value: string) => void;
  filterMonth: string;
  setFilterMonth: (value: string) => void;
}

const colors = {
  background: "#0B1120",
  card: "#151F32",
  cardHover: "#1B2940",
  border: "#263449",
  input: "#0B1120",
  text: "#F1F5F9",
  secondary: "#94A3B8",
  green: "#34D399",
  greenBg: "rgba(16,185,129,0.12)",
  red: "#FB7185",
  redBg: "rgba(251,113,133,0.12)",
  blue: "#60A5FA",
};

const styles: Record<string, CSSProperties> = {
  page: {
    flex: 1,
    minWidth: 0,
    minHeight: "100vh",
    padding: "32px",
    background: colors.background,
    color: colors.text,
    boxSizing: "border-box",
  },
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
  },
  heading: {
    fontSize: "30px",
    fontWeight: 800,
    margin: 0,
    letterSpacing: "-1px",
  },
  subtitle: {
    color: colors.secondary,
    fontSize: "14px",
    margin: "8px 0 28px",
  },
  card: {
    background: colors.card,
    border: `1px solid ${colors.border}`,
    borderRadius: "18px",
    padding: "24px",
    marginBottom: "22px",
    boxSizing: "border-box",
  },
  sectionTitle: {
    fontSize: "18px",
    fontWeight: 700,
    margin: "0 0 20px",
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: 600,
    color: "#CBD5E1",
    marginBottom: "8px",
  },
  input: {
    width: "100%",
    padding: "13px 14px",
    background: colors.input,
    color: colors.text,
    border: `1px solid ${colors.border}`,
    borderRadius: "10px",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
    colorScheme: "dark",
  },
  primaryButton: {
    padding: "13px 20px",
    background: "#10B981",
    color: "#052E25",
    border: "none",
    borderRadius: "10px",
    fontSize: "13px",
    fontWeight: 700,
    cursor: "pointer",
  },
  secondaryButton: {
    padding: "11px 16px",
    background: "#263449",
    color: "#E2E8F0",
    border: `1px solid #334155`,
    borderRadius: "9px",
    fontSize: "12px",
    fontWeight: 600,
    cursor: "pointer",
  },
  summaryCard: {
    flex: "1 1 220px",
    padding: "20px",
    borderRadius: "14px",
    border: `1px solid ${colors.border}`,
    background: "#111C30",
  },
  smallText: {
    fontSize: "12px",
    color: colors.secondary,
    margin: 0,
  },
};

function TransactionFilter({
  filterType,
  setFilterType,
  filterMonth,
  setFilterMonth,
}: TransactionFilterProps) {
  return (
    <div style={{
      display: "flex",
      gap: "14px",
      flexWrap: "wrap",
      marginTop: "16px",
    }}>
      <label style={{ flex: "1 1 180px" }}>
        <span style={styles.label}>Jenis Transaksi</span>
        <select
          style={styles.input}
          value={filterType}
          onChange={(event) => setFilterType(event.target.value)}
        >
          <option value="all">Semua Jenis</option>
          <option value="income">Pemasukan</option>
          <option value="expense">Pengeluaran</option>
        </select>
      </label>

      <label style={{ flex: "1 1 180px" }}>
        <span style={styles.label}>Bulan Transaksi</span>
        <input
          style={styles.input}
          type="month"
          value={filterMonth}
          onChange={(event) => setFilterMonth(event.target.value)}
        />
      </label>
    </div>
  );
}

function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [form, setForm] = useState<TransactionInput>(initialForm);
  const [editingId, setEditingId] = useState<string | number | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filterType, setFilterType] = useState("all");
  const [filterMonth, setFilterMonth] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const data = await getTransactions();
      setTransactions(data);
      setError("");
    } catch {
      setError("Gagal memuat transaksi.");
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch {
      setError("Gagal memuat kategori.");
    }
  };

  useEffect(() => {
    loadTransactions();
    loadCategories();
  }, []);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "amount" ? Number(value) : value,
      ...(name === "type" ? { category: "" } : {}),
    }));
  };

  const filteredCategories = categories.filter(
    (category) => category.type === form.type
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!form.category) {
      setError("Silakan pilih kategori terlebih dahulu.");
      return;
    }

    try {
      if (editingId !== null) {
        await updateTransaction(editingId, form);
      } else {
        await createTransaction(form);
      }

      setForm({
        ...initialForm,
        date: new Date().toISOString().slice(0, 10),
      });

      setEditingId(null);
      await loadTransactions();
    } catch {
      setError("Transaksi gagal disimpan. Periksa koneksi server.");
    }
  };

  const handleEdit = (transaction: Transaction) => {
    setForm({
      title: transaction.title,
      category: transaction.category,
      amount: transaction.amount,
      type: transaction.type,
      date: transaction.date,
    });

    setEditingId(transaction.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string | number) => {
    if (!window.confirm("Yakin ingin menghapus transaksi ini?")) return;

    try {
      await deleteTransaction(id);
      await loadTransactions();
    } catch {
      setError("Transaksi gagal dihapus.");
    }
  };

  const cancelEdit = () => {
    setForm({
      ...initialForm,
      date: new Date().toISOString().slice(0, 10),
    });
    setEditingId(null);
    setError("");
  };

  const filteredTransactions = transactions.filter((transaction) => {
    const matchType =
      filterType === "all" || transaction.type === filterType;

    const matchMonth =
      !filterMonth || transaction.date.startsWith(filterMonth);

    const matchSearch =
      transaction.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchCategory =
      filterCategory === "all" ||
      transaction.category === filterCategory;

    return matchType && matchMonth && matchSearch && matchCategory;
  });

  const totalIncome = filteredTransactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + Number(item.amount), 0);

  const totalExpense = filteredTransactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  const formatRupiah = (amount: number) =>
    `Rp ${Number(amount).toLocaleString("id-ID")}`;

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main style={styles.page}>
        <div style={styles.container}>

          {/* HEADER */}
          <header style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
            marginBottom: "25px",
          }}>
            <div>
              <p style={{
                color: colors.green,
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "2px",
                margin: "0 0 8px",
              }}>
                FINANCIAL MANAGEMENT
              </p>

              <h1 style={styles.heading}>Transaksi</h1>

              <p style={styles.subtitle}>
                Kelola dan pantau seluruh pemasukan serta pengeluaranmu.
              </p>
            </div>

            <div style={{
              padding: "10px 15px",
              background: colors.greenBg,
              color: colors.green,
              border: "1px solid rgba(16,185,129,0.25)",
              borderRadius: "30px",
              fontSize: "12px",
              fontWeight: 700,
            }}>
              VELTRI TRANSACTIONS
            </div>
          </header>

          {/* SUMMARY */}
          <section style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "16px",
            marginBottom: "24px",
          }}>
            <div style={styles.summaryCard}>
              <p style={styles.smallText}>Total Pemasukan</p>

              <h2 style={{
                color: colors.green,
                fontSize: "24px",
                margin: "12px 0 0",
                overflowWrap: "anywhere",
              }}>
                {formatRupiah(totalIncome)}
              </h2>

              <p style={{
                color: colors.secondary,
                fontSize: "11px",
                margin: "8px 0 0",
              }}>
                Dari transaksi yang ditampilkan
              </p>
            </div>

            <div style={styles.summaryCard}>
              <p style={styles.smallText}>Total Pengeluaran</p>

              <h2 style={{
                color: colors.red,
                fontSize: "24px",
                margin: "12px 0 0",
                overflowWrap: "anywhere",
              }}>
                {formatRupiah(totalExpense)}
              </h2>

              <p style={{
                color: colors.secondary,
                fontSize: "11px",
                margin: "8px 0 0",
              }}>
                Dari transaksi yang ditampilkan
              </p>
            </div>

            <div style={styles.summaryCard}>
              <p style={styles.smallText}>Selisih Transaksi</p>

              <h2 style={{
                color: totalIncome - totalExpense >= 0
                  ? colors.green
                  : colors.red,
                fontSize: "24px",
                margin: "12px 0 0",
                overflowWrap: "anywhere",
              }}>
                {formatRupiah(totalIncome - totalExpense)}
              </h2>

              <p style={{
                color: colors.secondary,
                fontSize: "11px",
                margin: "8px 0 0",
              }}>
                Pemasukan dikurangi pengeluaran
              </p>
            </div>
          </section>

          {/* FORM */}
          <section style={styles.card}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "22px",
            }}>
              <div style={{
                width: "42px",
                height: "42px",
                borderRadius: "12px",
                background: colors.greenBg,
                color: colors.green,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: "23px",
              }}>
                +
              </div>

              <div>
                <h2 style={{ ...styles.sectionTitle, margin: 0 }}>
                  {editingId !== null ? "Edit Transaksi" : "Tambah Transaksi"}
                </h2>

                <p style={{
                  color: colors.secondary,
                  fontSize: "12px",
                  margin: "5px 0 0",
                }}>
                  Masukkan informasi transaksi kamu.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "18px",
              }}>
                <label>
                  <span style={styles.label}>Nama Transaksi</span>
                  <input
                    style={styles.input}
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Contoh: Gaji bulanan"
                    required
                  />
                </label>

                <label>
                  <span style={styles.label}>Jenis Transaksi</span>
                  <select
                    style={styles.input}
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                  >
                    <option value="income">Pemasukan</option>
                    <option value="expense">Pengeluaran</option>
                  </select>
                </label>

                <label>
                  <span style={styles.label}>Kategori</span>
                  <select
                    style={styles.input}
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Pilih kategori</option>

                    {filteredCategories.map((category) => (
                      <option key={category.id} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span style={styles.label}>Jumlah (Rupiah)</span>
                  <input
                    style={styles.input}
                    name="amount"
                    type="number"
                    min="1"
                    value={form.amount || ""}
                    onChange={handleChange}
                    placeholder="Contoh: 50000"
                    required
                  />
                </label>

                <label>
                  <span style={styles.label}>Tanggal</span>
                  <input
                    style={styles.input}
                    name="date"
                    type="date"
                    value={form.date}
                    onChange={handleChange}
                    required
                  />
                </label>
              </div>

              {filteredCategories.length === 0 && (
                <p style={{
                  color: colors.red,
                  fontSize: "12px",
                  marginTop: "14px",
                }}>
                  Belum ada kategori untuk jenis transaksi ini.
                  Tambahkan kategori terlebih dahulu di halaman Kategori.
                </p>
              )}

              <div style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
                marginTop: "22px",
              }}>
                <button
                  type="submit"
                  style={styles.primaryButton}
                >
                  {editingId !== null
                    ? "Simpan Perubahan"
                    : "+ Tambah Transaksi"}
                </button>

                {editingId !== null && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    style={styles.secondaryButton}
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* HISTORY */}
          <section style={styles.card}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              marginBottom: "20px",
            }}>
              <div>
                <h2 style={{ ...styles.sectionTitle, margin: 0 }}>
                  Riwayat Transaksi
                </h2>

                <p style={{
                  color: colors.secondary,
                  fontSize: "12px",
                  margin: "6px 0 0",
                }}>
                  {filteredTransactions.length} transaksi ditemukan
                </p>
              </div>

              <span style={{
                background: "#263449",
                color: "#CBD5E1",
                padding: "8px 12px",
                borderRadius: "8px",
                fontSize: "11px",
              }}>
                TRANSACTION HISTORY
              </span>
            </div>

            {/* SEARCH */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "12px",
            }}>
              <input
                style={styles.input}
                type="text"
                placeholder="Cari transaksi atau kategori..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />

              <select
                style={styles.input}
                value={filterCategory}
                onChange={(event) => setFilterCategory(event.target.value)}
              >
                <option value="all">Semua Kategori</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <TransactionFilter
              filterType={filterType}
              setFilterType={setFilterType}
              filterMonth={filterMonth}
              setFilterMonth={setFilterMonth}
            />

            {error && (
              <div style={{
                marginTop: "18px",
                padding: "13px",
                background: colors.redBg,
                color: colors.red,
                border: "1px solid rgba(251,113,133,0.25)",
                borderRadius: "10px",
                fontSize: "13px",
              }}>
                {error}
              </div>
            )}

            {/* TRANSACTION LIST */}
            <div style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              marginTop: "22px",
            }}>
              {loading ? (
                <p style={{ color: colors.secondary }}>
                  Memuat data transaksi...
                </p>
              ) : filteredTransactions.length === 0 ? (
                <div style={{
                  padding: "40px 20px",
                  textAlign: "center",
                  background: "#111C30",
                  border: `1px dashed ${colors.border}`,
                  borderRadius: "14px",
                }}>
                  <div style={{ fontSize: "32px", marginBottom: "12px" }}>
                    ◇
                  </div>

                  <strong>Tidak ada transaksi ditemukan</strong>

                  <p style={{
                    color: colors.secondary,
                    fontSize: "12px",
                  }}>
                    Coba ubah pencarian atau filter transaksi.
                  </p>
                </div>
              ) : (
                filteredTransactions.map((transaction) => {
                  const isIncome = transaction.type === "income";

                  return (
                    <div
                      key={transaction.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "18px",
                        flexWrap: "wrap",
                        padding: "18px",
                        background: "#111C30",
                        border: `1px solid ${colors.border}`,
                        borderRadius: "14px",
                      }}
                    >
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "14px",
                        flex: "1 1 200px",
                        minWidth: 0,
                      }}>
                        <div style={{
                          width: "44px",
                          height: "44px",
                          borderRadius: "12px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          fontSize: "20px",
                          fontWeight: 800,
                          background: isIncome ? colors.greenBg : colors.redBg,
                          color: isIncome ? colors.green : colors.red,
                        }}>
                          {isIncome ? "↓" : "↑"}
                        </div>

                        <div style={{ minWidth: 0 }}>
                          <strong style={{
                            display: "block",
                            color: colors.text,
                            fontSize: "14px",
                            overflowWrap: "anywhere",
                          }}>
                            {transaction.title}
                          </strong>

                          <p style={{
                            color: colors.secondary,
                            fontSize: "12px",
                            margin: "6px 0",
                          }}>
                            {transaction.category} • {transaction.date}
                          </p>

                          <span style={{
                            display: "inline-block",
                            padding: "5px 9px",
                            borderRadius: "20px",
                            fontSize: "10px",
                            fontWeight: 700,
                            background: isIncome ? colors.greenBg : colors.redBg,
                            color: isIncome ? colors.green : colors.red,
                          }}>
                            {isIncome ? "PEMASUKAN" : "PENGELUARAN"}
                          </span>
                        </div>
                      </div>

                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        flexWrap: "wrap",
                      }}>
                        <strong style={{
                          color: isIncome ? colors.green : colors.red,
                          fontSize: "16px",
                          marginRight: "8px",
                          overflowWrap: "anywhere",
                        }}>
                          {isIncome ? "+" : "-"}
                          {formatRupiah(transaction.amount)}
                        </strong>

                        <button
                          type="button"
                          onClick={() => handleEdit(transaction)}
                          style={{
                            ...styles.secondaryButton,
                            color: colors.blue,
                          }}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(transaction.id)}
                          style={{
                            ...styles.secondaryButton,
                            color: colors.red,
                          }}
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          <p style={{
            textAlign: "center",
            color: "#475569",
            fontSize: "11px",
            marginTop: "30px",
          }}>
            VELTRI · Personal Finance Manager
          </p>
        </div>
      </main>
    </div>
  );
}

export default Transactions;
