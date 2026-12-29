
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";

interface SettingsData {
  theme: "dark" | "light";
  language: "id" | "en";
  currency: "IDR" | "USD";
  transactionNotification: boolean;
  budgetNotification: boolean;
  securityNotification: boolean;
  privacyMode: boolean;
}

const defaultSettings: SettingsData = {
  theme: "dark",
  language: "id",
  currency: "IDR",
  transactionNotification: true,
  budgetNotification: true,
  securityNotification: true,
  privacyMode: false,
};

function Settings() {
  const [settings, setSettings] = useState<SettingsData>(defaultSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("veltri-settings");

      if (stored) {
        setSettings({
          ...defaultSettings,
          ...JSON.parse(stored),
        });
      }
    } catch {
      console.error("Gagal membaca pengaturan.");
    }
  }, []);

  const updateSetting = <K extends keyof SettingsData>(
    key: K,
    value: SettingsData[K]
  ) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem("veltri-settings", JSON.stringify(settings));
    setSaved(true);
  };

  const dark = settings.theme === "dark";

  const colors = {
    background: dark ? "#0B1120" : "#F1F5F9",
    card: dark ? "#151F32" : "#FFFFFF",
    text: dark ? "#F1F5F9" : "#172033",
    secondary: dark ? "#94A3B8" : "#64748B",
    border: dark ? "#263449" : "#E2E8F0",
    input: dark ? "#0B1120" : "#F8FAFC",
  };

  const cardStyle = {
    background: colors.card,
    border: `1px solid ${colors.border}`,
    borderRadius: "16px",
    padding: "24px",
    marginBottom: "20px",
  };

  const selectStyle = {
    padding: "12px 14px",
    borderRadius: "10px",
    border: `1px solid ${colors.border}`,
    background: colors.input,
    color: colors.text,
    fontSize: "14px",
    outline: "none",
    minWidth: "150px",
  };

  const toggleStyle = {
    width: "46px",
    height: "25px",
    accentColor: "#10B981",
    cursor: "pointer",
  };

  const SettingRow = ({
    title,
    description,
    children,
  }: {
    title: string;
    description: string;
    children: React.ReactNode;
  }) => (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: "20px",
      flexWrap: "wrap",
      padding: "17px 0",
      borderBottom: `1px solid ${colors.border}`,
    }}>
      <div style={{ flex: 1, minWidth: "180px" }}>
        <p style={{
          color: colors.text,
          fontWeight: 600,
          margin: "0 0 6px",
          fontSize: "14px",
        }}>
          {title}
        </p>
        <p style={{
          color: colors.secondary,
          fontSize: "12px",
          margin: 0,
        }}>
          {description}
        </p>
      </div>
      {children}
    </div>
  );

  if (typeof SettingRow === "undefined") return null;

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main style={{
        flex: 1,
        minWidth: 0,
        minHeight: "100vh",
        padding: "36px",
        boxSizing: "border-box",
        background: colors.background,
        color: colors.text,
        transition: "0.2s",
      }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto" }}>

          {/* HEADER */}
          <div style={{ marginBottom: "30px" }}>
            <p style={{
              color: "#10B981",
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "2px",
            }}>
              VELTRI PREFERENCES
            </p>

            <h1 style={{
              fontSize: "30px",
              fontWeight: 800,
              margin: "8px 0",
            }}>
              Pengaturan
            </h1>

            <p style={{
              color: colors.secondary,
              fontSize: "14px",
            }}>
              Sesuaikan pengalaman penggunaan aplikasi VELTRI.
            </p>
          </div>

          {/* APPEARANCE */}
          <section style={cardStyle}>
            <h2 style={{ fontSize: "17px", margin: "0 0 8px" }}>
              🎨 Tampilan
            </h2>

            <p style={{
              color: colors.secondary,
              fontSize: "12px",
              marginBottom: "15px",
            }}>
              Atur tampilan halaman pengaturan.
            </p>

            <SettingRow
              title="Tema Aplikasi"
              description="Pilih tampilan gelap atau terang."
            >
              <select
                style={selectStyle}
                value={settings.theme}
                onChange={(e) =>
                  updateSetting("theme", e.target.value as "dark" | "light")
                }
              >
                <option value="dark">Dark Mode</option>
                <option value="light">Light Mode</option>
              </select>
            </SettingRow>
          </section>

          {/* NOTIFICATIONS */}
          <section style={cardStyle}>
            <h2 style={{ fontSize: "17px", margin: "0 0 8px" }}>
              🔔 Notifikasi
            </h2>

            <p style={{
              color: colors.secondary,
              fontSize: "12px",
              marginBottom: "15px",
            }}>
              Pilih pemberitahuan yang ingin diaktifkan.
            </p>

            <SettingRow
              title="Notifikasi Transaksi"
              description="Pemberitahuan terkait aktivitas transaksi."
            >
              <input
                type="checkbox"
                checked={settings.transactionNotification}
                onChange={(e) =>
                  updateSetting("transactionNotification", e.target.checked)
                }
                style={toggleStyle}
              />
            </SettingRow>

            <SettingRow
              title="Notifikasi Anggaran"
              description="Pemberitahuan saat anggaran mendekati batas."
            >
              <input
                type="checkbox"
                checked={settings.budgetNotification}
                onChange={(e) =>
                  updateSetting("budgetNotification", e.target.checked)
                }
                style={toggleStyle}
              />
            </SettingRow>

            <SettingRow
              title="Notifikasi Keamanan"
              description="Pemberitahuan terkait keamanan akun."
            >
              <input
                type="checkbox"
                checked={settings.securityNotification}
                onChange={(e) =>
                  updateSetting("securityNotification", e.target.checked)
                }
                style={toggleStyle}
              />
            </SettingRow>
          </section>

          {/* LANGUAGE AND CURRENCY */}
          <section style={cardStyle}>
            <h2 style={{ fontSize: "17px", margin: "0 0 8px" }}>
              🌐 Bahasa dan Mata Uang
            </h2>

            <SettingRow
              title="Bahasa"
              description="Pilih bahasa yang ingin digunakan."
            >
              <select
                style={selectStyle}
                value={settings.language}
                onChange={(e) =>
                  updateSetting("language", e.target.value as "id" | "en")
                }
              >
                <option value="id">Indonesia</option>
                <option value="en">English</option>
              </select>
            </SettingRow>

            <SettingRow
              title="Mata Uang"
              description="Pilih mata uang utama akun."
            >
              <select
                style={selectStyle}
                value={settings.currency}
                onChange={(e) =>
                  updateSetting("currency", e.target.value as "IDR" | "USD")
                }
              >
                <option value="IDR">IDR - Rupiah</option>
                <option value="USD">USD - US Dollar</option>
              </select>
            </SettingRow>
          </section>

          {/* PRIVACY */}
          <section style={cardStyle}>
            <h2 style={{ fontSize: "17px", margin: "0 0 8px" }}>
              🛡️ Privasi
            </h2>

            <SettingRow
              title="Mode Privasi"
              description="Preferensi untuk menyamarkan informasi saldo."
            >
              <input
                type="checkbox"
                checked={settings.privacyMode}
                onChange={(e) =>
                  updateSetting("privacyMode", e.target.checked)
                }
                style={toggleStyle}
              />
            </SettingRow>
          </section>

          {/* SAVE */}
          <div style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            gap: "15px",
            flexWrap: "wrap",
          }}>
            {saved && (
              <span style={{
                color: "#10B981",
                fontSize: "13px",
                fontWeight: 600,
              }}>
                ✓ Pengaturan berhasil disimpan
              </span>
            )}

            <button
              onClick={handleSave}
              style={{
                padding: "13px 24px",
                background: "#10B981",
                color: "#052E25",
                border: "none",
                borderRadius: "11px",
                fontSize: "14px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Simpan Pengaturan
            </button>
          </div>

          <p style={{
            textAlign: "center",
            color: colors.secondary,
            fontSize: "12px",
            marginTop: "35px",
          }}>
            VELTRI · Personal Finance Manager
          </p>
        </div>
      </main>
    </div>
  );
}

export default Settings;
