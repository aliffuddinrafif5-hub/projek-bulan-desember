
import { useEffect, useState } from "react";
import {
  Wallet,
  Utensils,
  Car,
  Briefcase,
  Pencil,
  Trash2,
  Plus,
  X,
  Folder,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../services/category";

import type {
  Category,
  CategoryType,
  CreateCategoryInput,
} from "../types/category";

function CategoryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filter, setFilter] = useState<CategoryType | "all">("all");
  const [name, setName] = useState("");
  const [type, setType] = useState<CategoryType>("expense");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoading(true);
        const data = await getCategories();
        setCategories(data);
        setError("");
      } catch {
        setError("Gagal mengambil data kategori.");
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  const filteredCategories = categories.filter(
    (category) =>
      filter === "all" || category.type === filter
  );

  const resetForm = () => {
    setName("");
    setType("expense");
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      alert("Nama kategori wajib diisi.");
      return;
    }

    const categoryData: CreateCategoryInput = {
      name: name.trim(),
      type,
      color: type === "income" ? "#16A34A" : "#EF4444",
      icon: editingId
        ? categories.find((item) => item.id === editingId)?.icon || "folder"
        : "folder",
    };

    try {
      setSaving(true);

      if (editingId) {
        const updated = await updateCategory(editingId, categoryData);

        setCategories((prev) =>
          prev.map((item) =>
            item.id === editingId ? updated : item
          )
        );
      } else {
        const created = await createCategory(categoryData);
        setCategories((prev) => [...prev, created]);
      }

      resetForm();
    } catch {
      alert("Gagal menyimpan kategori. Periksa koneksi server.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingId(category.id);
    setName(category.name);
    setType(category.type);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus kategori ini?"
    );

    if (!confirmed) return;

    try {
      await deleteCategory(id);

      setCategories((prev) =>
        prev.filter((category) => category.id !== id)
      );
    } catch {
      alert("Gagal menghapus kategori.");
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

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main category-page">
        <div className="category-header">
          <div>
            <span className="category-eyebrow">FINTRACK / KEUANGAN</span>
            <h1>Kategori</h1>
            <p>Kelola kategori pemasukan dan pengeluaranmu.</p>
          </div>

          <button
            className="add-category-button"
            onClick={() => setShowForm(true)}
          >
            <Plus size={18} />
            Tambah Kategori
          </button>
        </div>

        <div className="category-summary">
          <div className="summary-box">
            <span>Total Kategori</span>
            <h2>{categories.length}</h2>
          </div>

          <div className="summary-box income-summary">
            <span>Total Pemasukan</span>
            <h2>
              {categories.filter((item) => item.type === "income").length}
            </h2>
          </div>

          <div className="summary-box expense-summary">
            <span>Total Pengeluaran</span>
            <h2>
              {categories.filter((item) => item.type === "expense").length}
            </h2>
          </div>
        </div>

        <div className="category-toolbar">
          <div>
            <h2>Daftar Kategori</h2>
            <p>Daftar kategori keuangan yang kamu gunakan.</p>
          </div>

          <select
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as CategoryType | "all")
            }
          >
            <option value="all">Semua Kategori</option>
            <option value="income">Pemasukan</option>
            <option value="expense">Pengeluaran</option>
          </select>
        </div>

        <div className="category-grid">
          {loading ? (
            <p className="category-message">Memuat kategori...</p>
          ) : error ? (
            <p className="category-message error-message">{error}</p>
          ) : filteredCategories.length === 0 ? (
            <p className="category-message">Belum ada kategori.</p>
          ) : (
            filteredCategories.map((category) => (
              <article className="category-card" key={category.id}>
                <div
                  className="category-icon"
                  style={{
                    backgroundColor: `${category.color}20`,
                    color: category.color,
                  }}
                >
                  {renderIcon(category.icon)}
                </div>

                <div className="category-info">
                  <h3>{category.name}</h3>
                  <span
                    className={
                      category.type === "income"
                        ? "category-type income"
                        : "category-type expense"
                    }
                  >
                    {category.type === "income"
                      ? "Pemasukan"
                      : "Pengeluaran"}
                  </span>
                </div>

                <div className="category-actions">
                  <button
                    className="edit-category"
                    onClick={() => handleEdit(category)}
                    aria-label="Edit kategori"
                    title="Edit"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    className="delete-category"
                    onClick={() => handleDelete(category.id)}
                    aria-label="Hapus kategori"
                    title="Hapus"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        {showForm && (
          <div
            className="category-modal"
            onClick={(event) => {
              if (event.target === event.currentTarget && !saving) {
                resetForm();
              }
            }}
          >
            <div className="category-modal-content">
              <div className="modal-header">
                <div>
                  <h2>
                    {editingId ? "Edit Kategori" : "Tambah Kategori"}
                  </h2>
                  <p>Lengkapi informasi kategori keuangan.</p>
                </div>

                <button
                  onClick={resetForm}
                  disabled={saving}
                  aria-label="Tutup"
                >
                  <X size={20} />
                </button>
              </div>

              <label htmlFor="category-name">Nama Kategori</label>
              <input
                id="category-name"
                type="text"
                placeholder="Contoh: Belanja Bulanan"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />

              <label htmlFor="category-type">Jenis Kategori</label>
              <select
                id="category-type"
                value={type}
                onChange={(event) =>
                  setType(event.target.value as CategoryType)
                }
              >
                <option value="income">Pemasukan</option>
                <option value="expense">Pengeluaran</option>
              </select>

              <div className="modal-actions">
                <button
                  onClick={resetForm}
                  className="cancel-button"
                  disabled={saving}
                >
                  Batal
                </button>

                <button
                  onClick={handleSubmit}
                  className="save-category-button"
                  disabled={saving}
                >
                  {saving
                    ? "Menyimpan..."
                    : editingId
                      ? "Simpan Perubahan"
                      : "Simpan Kategori"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default CategoryPage;
