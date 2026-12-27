
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Wallet,
  Utensils,
  Car,
  Briefcase,
  Folder,
  X,
} from "lucide-react";

import Sidebar from "../components/Sidebar";

import {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
} from "../services/budget";

import { getCategories } from "../services/category";
import { getTransactions } from "../services/transaction";

import type { Budget, CreateBudgetInput } from "../types/budget";
import type { Category } from "../types/category";
import type { Transaction } from "../types/transaction";

function BudgetPage() {
  const currentMonth = new Date().toISOString().slice(0, 7);

  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        const [budgetData, categoryData, transactionData] =
          await Promise.all([
            getBudgets(),
            getCategories(),
            getTransactions(),
          ]);

        setBudgets(budgetData);
        setCategories(categoryData);
        setTransactions(transactionData);
        setError("");
      } catch {
        setError("Gagal mengambil data anggaran.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const expenseCategories = categories.filter(
    (category) => category.type === "expense"
  );

  const monthBudgets = budgets.filter(
    (budget) => budget.month === selectedMonth
  );

  const getSpent = (id: string) => {
  const category = categories.find(
    (item) => item.id === id
  );
    if (!category) return 0;

    return transactions
      .filter((transaction) => {
        return (
          transaction.category === category.name &&
          transaction.type === "expense" &&
          transaction.date.slice(0, 7) === selectedMonth
        );
      })
      .reduce(
        (total, transaction) => total + Number(transaction.amount),
        0
      );
  };

  const totalBudget = monthBudgets.reduce(
    (total, budget) => total + Number(budget.amount),
    0
  );

  const totalSpent = monthBudgets.reduce(
    (total, budget) => total + getSpent(budget.categoryId),
    0
  );

  const remainingBudget = totalBudget - totalSpent;

  const formatRupiah = (value: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(value);

  const resetForm = () => {
    setCategoryId("");
    setAmount("");
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    const numericAmount = Number(amount);

    if (!categoryId || !amount || numericAmount <= 0) {
      alert("Pilih kategori dan masukkan anggaran yang valid.");
      return;
    }

    const duplicate = budgets.some(
      (budget) =>
        budget.categoryId === categoryId &&
        budget.month === selectedMonth &&
        budget.id !== editingId
    );

    if (duplicate) {
      alert("Kategori ini sudah memiliki anggaran pada bulan tersebut.");
      return;
    }

    const data: CreateBudgetInput = {
      categoryId,
      amount: numericAmount,
      month: selectedMonth,
    };

    try {
      setSaving(true);

      if (editingId) {
        const updated = await updateBudget(editingId, data);

        setBudgets((prev) =>
          prev.map((item) => item.id === editingId ? updated : item)
        );
      } else {
        const created = await createBudget(data);
        setBudgets((prev) => [...prev, created]);
      }

      resetForm();
    } catch {
      alert("Gagal menyimpan anggaran.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (budget: Budget) => {
    setEditingId(budget.id);
    setCategoryId(budget.categoryId);
    setAmount(String(budget.amount));
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Yakin ingin menghapus anggaran ini?")) return;

    try {
      await deleteBudget(id);

      setBudgets((prev) => prev.filter((item) => item.id !== id));
    } catch {
      alert("Gagal menghapus anggaran.");
    }
  };

  const renderIcon = (icon: string) => {
    const icons = {
      wallet: <Wallet size={22} />,
      utensils: <Utensils size={22} />,
      car: <Car size={22} />,
      briefcase: <Briefcase size={22} />,
      folder: <Folder size={22} />,
    };

    return icons[icon as keyof typeof icons] || <Folder size={22} />;
  };

  const progress = totalBudget > 0
    ? Math.min((totalSpent / totalBudget) * 100, 100)
    : 0;

  const budgetCards = useMemo(
    () => monthBudgets,
    [monthBudgets]
  );

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main budget-page">
        <header className="budget-header">
          <div>
            <span className="budget-eyebrow">FINTRACK / KEUANGAN</span>
            <h1>Anggaran</h1>
            <p>Atur dan pantau batas pengeluaran bulananmu.</p>
          </div>

          <button
            className="budget-add-button"
            onClick={() => setShowForm(true)}
          >
            <Plus size={18} />
            Tambah Anggaran
          </button>
        </header>

        <div className="budget-month">
          <label htmlFor="budget-month">Periode Anggaran</label>
          <input
            id="budget-month"
            type="month"
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
          />
        </div>

        <section className="budget-summary">
          <article className="budget-summary-card">
            <span>Total Anggaran</span>
            <h2>{formatRupiah(totalBudget)}</h2>
          </article>

          <article className="budget-summary-card">
            <span>Total Terpakai</span>
            <h2 className="spent-value">{formatRupiah(totalSpent)}</h2>
          </article>

          <article className="budget-summary-card">
            <span>Sisa Anggaran</span>
            <h2 className={remainingBudget < 0 ? "over-budget" : "remaining-value"}>
              {formatRupiah(remainingBudget)}
            </h2>
          </article>
        </section>

        <section className="budget-overview">
          <div className="budget-overview-header">
            <div>
              <h2>Ringkasan Penggunaan</h2>
              <p>Penggunaan anggaran pada bulan ini.</p>
            </div>

            <strong>{progress.toFixed(0)}%</strong>
          </div>

          <div className="budget-progress-track">
            <div
              className="budget-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="budget-progress-label">
            <span>{formatRupiah(totalSpent)} terpakai</span>
            <span>{formatRupiah(totalBudget)} total</span>
          </div>
        </section>

        <section className="budget-list-section">
          <div className="budget-list-header">
            <div>
              <h2>Rincian Anggaran</h2>
              <p>Anggaran berdasarkan kategori pengeluaran.</p>
            </div>
          </div>

          {loading ? (
            <p>Memuat anggaran...</p>
          ) : error ? (
            <p className="budget-error">{error}</p>
          ) : budgetCards.length === 0 ? (
            <div className="budget-empty">
              <Wallet size={38} />
              <h3>Belum ada anggaran</h3>
              <p>Tambahkan anggaran pertamamu untuk mulai memantau pengeluaran.</p>
              <button
                className="budget-add-button"
                onClick={() => setShowForm(true)}
              >
                <Plus size={17} />
                Buat Anggaran
              </button>
            </div>
          ) : (
            <div className="budget-grid">
              {budgetCards.map((budget) => {
                const category = categories.find(
                  (item) => item.id === budget.categoryId
                );

                const spent = getSpent(budget.categoryId);
                const percentage = budget.amount > 0
                  ? (spent / budget.amount) * 100
                  : 0;

                const exceeded = percentage > 100;

                return (
                  <article className="budget-card" key={budget.id}>
                    <div className="budget-card-top">
                      <div className="budget-category-icon">
                        {renderIcon(category?.icon || "folder")}
                      </div>

                      <div className="budget-card-actions">
                        <button
                          onClick={() => handleEdit(budget)}
                          aria-label="Edit anggaran"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(budget.id)}
                          aria-label="Hapus anggaran"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <h3>{category?.name || "Kategori tidak ditemukan"}</h3>

                    <div className="budget-card-amount">
                      <strong>{formatRupiah(spent)}</strong>
                      <span>dari {formatRupiah(budget.amount)}</span>
                    </div>

                    <div className="budget-progress-track">
                      <div
                        className={`budget-progress-fill ${
                          exceeded ? "danger-progress" : ""
                        }`}
                        style={{
                          width: `${Math.min(percentage, 100)}%`,
                        }}
                      />
                    </div>

                    <div className="budget-card-footer">
                      <span className={exceeded ? "over-budget" : ""}>
                        {percentage.toFixed(0)}% terpakai
                      </span>

                      <span>
                        {exceeded
                          ? "Melebihi batas"
                          : `Sisa ${formatRupiah(budget.amount - spent)}`}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {showForm && (
          <div className="budget-modal">
            <div className="budget-modal-content">
              <div className="budget-modal-header">
                <div>
                  <h2>{editingId ? "Edit Anggaran" : "Tambah Anggaran"}</h2>
                  <p>Tentukan batas pengeluaran kategori.</p>
                </div>

                <button onClick={resetForm} disabled={saving}>
                  <X size={20} />
                </button>
              </div>

              <label htmlFor="budget-category">Kategori Pengeluaran</label>
              <select
                id="budget-category"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
              >
                <option value="">Pilih kategori</option>

                {expenseCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <label htmlFor="budget-amount">Nominal Anggaran (Rp)</label>
              <input
                id="budget-amount"
                type="number"
                min="1"
                placeholder="Contoh: 1000000"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />

              <label htmlFor="budget-form-month">Bulan Anggaran</label>
              <input
                id="budget-form-month"
                type="month"
                value={selectedMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
              />

              <div className="budget-modal-actions">
                <button
                  className="budget-cancel-button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Batal
                </button>

                <button
                  className="budget-add-button"
                  onClick={handleSubmit}
                  disabled={saving}
                >
                  {saving ? "Menyimpan..." : "Simpan Anggaran"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default BudgetPage;
