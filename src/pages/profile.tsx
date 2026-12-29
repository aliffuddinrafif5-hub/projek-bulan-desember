
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";

interface ProfileUser {
  id: string | number;
  name: string;
  email: string;
  avatar?: string;
}

function Profile() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatar, setAvatar] = useState("");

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

  // Memuat profil pengguna
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await axios.get<ProfileUser>(
          "http://localhost:5000/api/profile",
          { headers }
        );

        setName(response.data.name);
        setEmail(response.data.email);
        setAvatar(response.data.avatar || "");
      } catch {
        setError("Gagal memuat profil pengguna.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  // Memperbarui nama dan email
  const handleUpdateProfile = async (
    e: FormEvent<HTMLFormElement>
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

      const oldUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({ ...oldUser, name, email })
      );

      setMessage(
        response.data.message || "Profil berhasil diperbarui."
      );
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

  // Upload foto profil
  const handleAvatarChange = async (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Format foto harus JPG, PNG, atau WEBP.");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Ukuran foto maksimal 2 MB.");
      e.target.value = "";
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const reader = new FileReader();

      const imageData = await new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          if (typeof reader.result === "string") {
            resolve(reader.result);
          } else {
            reject(new Error("Gagal membaca foto."));
          }
        };

        reader.onerror = () => reject(new Error("Gagal membaca foto."));
        reader.readAsDataURL(file);
      });

      const response = await axios.put(
        "http://localhost:5000/api/profile/avatar",
        { avatar: imageData },
        { headers }
      );

      setAvatar(response.data.avatar);
      setMessage("Foto profil berhasil diperbarui.");
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Gagal mengunggah foto."
          : "Gagal membaca atau mengunggah foto."
      );
    } finally {
      setSaving(false);
      e.target.value = "";
    }
  };

  // Menghapus foto profil
  const handleRemoveAvatar = async () => {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await axios.put(
        "http://localhost:5000/api/profile/avatar",
        { avatar: "" },
        { headers }
      );

      setAvatar(response.data.avatar || "");
      setMessage("Foto profil berhasil dihapus.");
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Gagal menghapus foto."
          : "Terjadi kesalahan."
      );
    } finally {
      setSaving(false);
    }
  };

  // Mengganti password
  const handleChangePassword = async (
    e: FormEvent<HTMLFormElement>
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

  // Desain VELTRI Premium
  const styles = {
    page: {
      flex: 1,
      minWidth: 0,
      minHeight: "100vh",
      padding: "36px",
      background: "#0B1120",
      color: "#F1F5F9",
      boxSizing: "border-box" as const,
    },
    container: {
      maxWidth: "1100px",
      margin: "0 auto",
    },
    heading: {
      fontSize: "30px",
      fontWeight: 800,
      margin: 0,
      letterSpacing: "-1px",
    },
    subtitle: {
      color: "#94A3B8",
      margin: "8px 0 30px",
      fontSize: "14px",
    },
    card: {
      background: "#151F32",
      padding: "26px",
      borderRadius: "18px",
      border: "1px solid #263449",
      marginBottom: "20px",
      boxSizing: "border-box" as const,
    },
    title: {
      fontSize: "18px",
      fontWeight: 700,
      margin: "0 0 22px",
      color: "#F1F5F9",
    },
    form: {
      display: "flex",
      flexDirection: "column" as const,
      gap: "18px",
    },
    label: {
      display: "block",
      fontSize: "13px",
      fontWeight: 600,
      marginBottom: "9px",
      color: "#CBD5E1",
    },
    input: {
      width: "100%",
      padding: "14px 16px",
      border: "1px solid #334155",
      borderRadius: "11px",
      fontSize: "14px",
      boxSizing: "border-box" as const,
      outline: "none",
      background: "#0B1120",
      color: "#F1F5F9",
    },
    button: {
      padding: "13px 20px",
      background: "#10B981",
      color: "#052E25",
      border: "none",
      borderRadius: "11px",
      fontSize: "14px",
      fontWeight: 700,
      cursor: "pointer",
      width: "fit-content",
    },
    secondaryButton: {
      padding: "12px 18px",
      background: "#263449",
      color: "#E2E8F0",
      border: "1px solid #334155",
      borderRadius: "11px",
      fontSize: "13px",
      fontWeight: 600,
      cursor: "pointer",
    },
    success: {
      padding: "14px",
      background: "rgba(16,185,129,0.12)",
      color: "#34D399",
      border: "1px solid rgba(16,185,129,0.3)",
      borderRadius: "11px",
      marginBottom: "18px",
    },
    error: {
      padding: "14px",
      background: "rgba(239,68,68,0.12)",
      color: "#FCA5A5",
      border: "1px solid rgba(239,68,68,0.3)",
      borderRadius: "11px",
      marginBottom: "18px",
    },
    avatar: {
      width: "112px",
      height: "112px",
      borderRadius: "50%",
      objectFit: "cover" as const,
      border: "4px solid #10B981",
      background: "#1E293B",
    },
    sectionIcon: {
      width: "42px",
      height: "42px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "rgba(16,185,129,0.12)",
      color: "#34D399",
      borderRadius: "12px",
      fontSize: "20px",
      flexShrink: 0,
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
        <div style={styles.container}>

          {/* HEADER */}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
          }}>
            <div>
              <h1 style={styles.heading}>My Profile</h1>
              <p style={styles.subtitle}>
                Kelola identitas dan keamanan akun VELTRI kamu.
              </p>
            </div>

            <div style={{
              padding: "9px 15px",
              borderRadius: "30px",
              background: "rgba(16,185,129,0.12)",
              color: "#34D399",
              fontSize: "12px",
              fontWeight: 700,
              border: "1px solid rgba(16,185,129,0.25)",
            }}>
              ● ACCOUNT SETTINGS
            </div>
          </div>

          {message && <div style={styles.success}>{message}</div>}
          {error && <div style={styles.error}>{error}</div>}

          {/* PROFILE HEADER CARD */}
          <section style={{
            ...styles.card,
            display: "flex",
            alignItems: "center",
            gap: "25px",
            flexWrap: "wrap",
            padding: "30px",
            background: "linear-gradient(120deg, #172A3C, #151F32)",
          }}>
            {avatar ? (
              <img
                src={avatar}
                alt="Foto profil"
                style={styles.avatar}
              />
            ) : (
              <div style={{
                ...styles.avatar,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "42px",
                fontWeight: 800,
                color: "#34D399",
              }}>
                {name.charAt(0).toUpperCase() || "U"}
              </div>
            )}

            <div style={{ flex: 1, minWidth: "200px" }}>
              <p style={{
                color: "#94A3B8",
                fontSize: "12px",
                margin: "0 0 7px",
                letterSpacing: "1px",
              }}>
                PERSONAL ACCOUNT
              </p>

              <h2 style={{
                margin: "0 0 7px",
                fontSize: "25px",
                color: "#F8FAFC",
              }}>
                {name || "Pengguna VELTRI"}
              </h2>

              <p style={{
                margin: 0,
                color: "#94A3B8",
                fontSize: "14px",
              }}>
                {email}
              </p>
            </div>

            <div style={{
              display: "flex",
              gap: "10px",
              flexWrap: "wrap",
            }}>
              <label style={{
                ...styles.button,
                display: "inline-block",
              }}>
                {saving ? "Memproses..." : "↑ Ganti Foto"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarChange}
                  disabled={saving}
                  style={{ display: "none" }}
                />
              </label>

              {avatar && (
                <button
                  type="button"
                  style={styles.secondaryButton}
                  onClick={handleRemoveAvatar}
                  disabled={saving}
                >
                  Hapus Foto
                </button>
              )}
            </div>

            <p style={{
              width: "100%",
              color: "#64748B",
              fontSize: "12px",
              margin: 0,
            }}>
              Format JPG, PNG, WEBP · Maksimal 2 MB
            </p>
          </section>

          {/* ACCOUNT INFORMATION */}
          <section style={styles.card}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "24px",
            }}>
              <div style={styles.sectionIcon}>♙</div>

              <div>
                <h2 style={{ ...styles.title, margin: 0 }}>
                  Informasi Akun
                </h2>
                <p style={{
                  color: "#64748B",
                  fontSize: "12px",
                  margin: "5px 0 0",
                }}>
                  Perbarui informasi pribadi kamu.
                </p>
              </div>
            </div>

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
                <label style={styles.label}>Alamat Email</label>
                <input
                  style={styles.input}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button
                style={styles.button}
                type="submit"
                disabled={saving}
              >
                {saving ? "Menyimpan..." : "Simpan Perubahan →"}
              </button>
            </form>
          </section>

          {/* ACCOUNT SECURITY */}
          <section style={styles.card}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "24px",
            }}>
              <div style={{
                ...styles.sectionIcon,
                background: "rgba(59,130,246,0.12)",
                color: "#60A5FA",
              }}>
                ♧
              </div>

              <div>
                <h2 style={{ ...styles.title, margin: 0 }}>
                  Keamanan Akun
                </h2>
                <p style={{
                  color: "#64748B",
                  fontSize: "12px",
                  margin: "5px 0 0",
                }}>
                  Pastikan akun kamu tetap terlindungi.
                </p>
              </div>
            </div>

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
                <p style={{
                  color: "#64748B",
                  fontSize: "12px",
                  margin: "8px 0 0",
                }}>
                  Gunakan minimal 8 karakter.
                </p>
              </div>

              <button
                style={styles.button}
                type="submit"
                disabled={saving}
              >
                {saving ? "Memproses..." : "Perbarui Password →"}
              </button>
            </form>
          </section>

          {/* FOOTER */}
          <p style={{
            color: "#475569",
            fontSize: "12px",
            textAlign: "center",
            marginTop: "30px",
          }}>
            VELTRI · Personal Finance Manager
          </p>

        </div>
      </main>
    </div>
  );
}

export default Profile;
