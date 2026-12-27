
import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";

function Profile() {
  const [, setUser] = useState<any>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/profile",
          { headers }
        );

        setUser(response.data);
        setName(response.data.name);
        setEmail(response.data.email);
      } catch {
        setError("Gagal memuat profil pengguna.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleUpdateProfile = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await axios.put(
        "http://localhost:5000/api/profile",
        { name, email },
        { headers }
      );

      setUser(response.data);

      const oldUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({ ...oldUser, name, email })
      );

      setMessage("Profil berhasil diperbarui.");
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Gagal memperbarui profil."
          : "Terjadi kesalahan."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      await axios.put(
        "http://localhost:5000/api/profile/password",
        { currentPassword, newPassword },
        { headers }
      );

      setCurrentPassword("");
      setNewPassword("");
      setMessage("Password berhasil diperbarui.");
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Gagal memperbarui password."
          : "Terjadi kesalahan."
      );
    } finally {
      setSaving(false);
    }
  };

  const styles = {
    page: {
      width: "100%",
      minWidth: 0,
      minHeight: "100vh",
      padding: "28px 32px",
      background: "#f4f6fc",
      color: "#1e293b",
      boxSizing: "border-box" as const,
    },
    heading: {
      fontSize: "28px",
      fontWeight: 700,
      margin: "0",
    },
    subtitle: {
      color: "#64748b",
      margin: "6px 0 18px",
      fontSize: "14px",
    },
    card: {
      background: "#ffffff",
      padding: "20px",
      borderRadius: "15px",
      maxWidth: "850px",
      marginBottom: "16px",
      boxShadow: "0 4px 15px rgba(0,0,0,0.04)",
      boxSizing: "border-box" as const,
    },
    title: {
      fontSize: "20px",
      fontWeight: 700,
      margin: "0 0 16px",
    },
    form: {
      display: "flex",
      flexDirection: "column" as const,
      gap: "12px",
    },
    label: {
      display: "block",
      fontSize: "14px",
      fontWeight: 600,
      marginBottom: "7px",
      color: "#334155",
    },
    input: {
      width: "100%",
      padding: "12px 14px",
      border: "1px solid #cbd5e1",
      borderRadius: "9px",
      fontSize: "14px",
      boxSizing: "border-box" as const,
      outline: "none",
      background: "#ffffff",
      color: "#1e293b",
    },
    button: {
      padding: "12px 20px",
      background: "#4f46e5",
      color: "#ffffff",
      border: "none",
      borderRadius: "9px",
      fontSize: "14px",
      fontWeight: 600,
      cursor: "pointer",
      width: "fit-content",
    },
    success: {
      padding: "12px",
      background: "#dcfce7",
      color: "#166534",
      borderRadius: "8px",
      marginBottom: "15px",
    },
    error: {
      padding: "12px",
      background: "#fee2e2",
      color: "#991b1b",
      borderRadius: "8px",
      marginBottom: "15px",
    },
  };

  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <main style={styles.page}>Memuat profil...</main>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main style={styles.page}>
        <h1 style={styles.heading}>Profil Pengguna</h1>
        <p style={styles.subtitle}>
          Kelola informasi akun dan keamanan FinTrack.
        </p>

        {message && <div style={styles.success}>{message}</div>}
        {error && <div style={styles.error}>{error}</div>}

        <section style={styles.card}>
          <h2 style={styles.title}>Informasi Akun</h2>

          <form style={styles.form} onSubmit={handleUpdateProfile}>
            <div>
              <label style={styles.label}>Nama Pengguna</label>
              <input
                style={styles.input}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={styles.label}>Email</label>
              <input
                style={styles.input}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button style={styles.button} type="submit" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </form>
        </section>

        <section style={styles.card}>
          <h2 style={styles.title}>Ganti Password</h2>

          <form style={styles.form} onSubmit={handleChangePassword}>
            <div>
              <label style={styles.label}>Password Saat Ini</label>
              <input
                style={styles.input}
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={styles.label}>Password Baru</label>
              <input
                style={styles.input}
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>

            <button style={styles.button} type="submit" disabled={saving}>
              {saving ? "Memproses..." : "Perbarui Password"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default Profile;
