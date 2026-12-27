
import { useEffect, useState } from "react";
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

function TransactionFilter({
  filterType,
  setFilterType,
  filterMonth,
  setFilterMonth,
}: TransactionFilterProps) {
  return (
    <div className="transaction-filter">
      <label>
        Jenis
        <select
          value={filterType}
          onChange={(event) => setFilterType(event.target.value)}
        >
          <option value="all">Semua</option>
          <option value="income">Pemasukan</option>
          <option value="expense">Pengeluaran</option>
        </select>
      </label>

      <label>
        Bulan
        <input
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

  // Filter dan pencarian
  const [filterType, setFilterType] = useState("all");
  const [filterMonth, setFilterMonth] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");

  // Memuat transaksi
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

  // Memuat kategori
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

  // Mengubah nilai form
  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "amount" ? Number(value) : value,
      ...(name === "type" ? { category: "" } : {}),
    }));
  };

  // Kategori berdasarkan jenis transaksi
  const filteredCategories = categories.filter(
    (category) => category.type === form.type
  );

  // Menyimpan transaksi
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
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

  // Mengedit transaksi
  const handleEdit = (transaction: Transaction) => {
    setForm({
      title: transaction.title,
      category: transaction.category,
      amount: transaction.amount,
      type: transaction.type,
      date: transaction.date,
    });

    setEditingId(transaction.id);
  };

  // Menghapus transaksi
  const handleDelete = async (id: string | number) => {
    if (!window.confirm("Yakin ingin menghapus transaksi ini?")) return;

    try {
      await deleteTransaction(id);
      await loadTransactions();
    } catch {
      setError("Transaksi gagal dihapus.");
    }
  };

  // Membatalkan edit
  const cancelEdit = () => {
    setForm({
      ...initialForm,
      date: new Date().toISOString().slice(0, 10),
    });
    setEditingId(null);
    setError("");
  };

  // Filter transaksi berdasarkan pencarian dan pilihan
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

  // Menghitung ringkasan transaksi yang sedang ditampilkan
  const totalIncome = filteredTransactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + Number(item.amount), 0);

  const totalExpense = filteredTransactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Transaksi</h1>
            <p>Kelola pemasukan dan pengeluaranmu.</p>
          </div>
        </header>

        {/* Form transaksi */}
        <section className="transaction-form-card">
          <h2>
            {editingId !== null ? "Edit Transaksi" : "Tambah Transaksi"}
          </h2>

          <form onSubmit={handleSubmit}>
            <label>Nama Transaksi</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Contoh: Gaji bulanan"
              required
            />

            <label>Jenis Transaksi</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
            >
              <option value="income">Pemasukan</option>
              <option value="expense">Pengeluaran</option>
            </select>

            <label>Kategori</label>
            <select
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

            {filteredCategories.length === 0 && (
              <p className="error-message">
                Belum ada kategori untuk jenis transaksi ini.
                Tambahkan kategori terlebih dahulu di halaman Kategori.
              </p>
            )}

            <label>Jumlah (Rupiah)</label>
            <input
              name="amount"
              type="number"
              min="1"
              value={form.amount || ""}
              onChange={handleChange}
              placeholder="Contoh: 50000"
              required
            />

            <label>Tanggal</label>
            <input
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              required
            />

            <div className="form-actions">
              <button type="submit">
                {editingId !== null ? "Simpan Perubahan" : "Tambah Transaksi"}
              </button>

              {editingId !== null && (
                <button type="button" onClick={cancelEdit}>
                  Batal
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Riwayat transaksi */}
        <section className="transaction-card transaction-history">
          <h2>Riwayat Transaksi</h2>

          {/* Pencarian */}
          <div className="transaction-search">
            <input
              type="text"
              placeholder="Cari nama transaksi atau kategori..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />

            <select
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

          {/* Filter jenis dan bulan */}
          <TransactionFilter
            filterType={filterType}
            setFilterType={setFilterType}
            filterMonth={filterMonth}
            setFilterMonth={setFilterMonth}
          />

          {error && <p className="error-message">{error}</p>}

          {/* Ringkasan */}
          <div className="transaction-summary">
            <div>
              <span>Total Pemasukan</span>
              <strong>
                Rp {totalIncome.toLocaleString("id-ID")}
              </strong>
            </div>

            <div>
              <span>Total Pengeluaran</span>
              <strong>
                Rp {totalExpense.toLocaleString("id-ID")}
              </strong>
            </div>
          </div>

          {/* Daftar transaksi */}
          {loading ? (
            <p>Memuat data...</p>
          ) : filteredTransactions.length === 0 ? (
            <p className="empty-state">
              Tidak ada transaksi yang sesuai dengan pencarian atau filter.
            </p>
          ) : (
            filteredTransactions.map((transaction) => (
              <div className="transaction-item" key={transaction.id}>
                <div>
                  <strong>{transaction.title}</strong>

                  <p>
                    {transaction.category} • {transaction.date}
                  </p>

                  <span className={transaction.type}>
                    {transaction.type === "income"
                      ? "Pemasukan"
                      : "Pengeluaran"}
                  </span>
                </div>

                <div className="transaction-actions">
                  <strong className={transaction.type}>
                    {transaction.type === "income" ? "+" : "-"}
                    Rp {Number(transaction.amount).toLocaleString("id-ID")}
                  </strong>

                  <button
                    type="button"
                    onClick={() => handleEdit(transaction)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(transaction.id)}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}

export default Transactions;
