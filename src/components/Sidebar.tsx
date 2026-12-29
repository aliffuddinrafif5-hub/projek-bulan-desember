
import { NavLink } from "react-router-dom";

function Sidebar() {
  const menuItems = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Kategori", path: "/categories" },
    { name: "Transaksi", path: "/transactions" },
    { name: "Anggaran", path: "/budgets" },
    { name: "Laporan", path: "/reports" },
    { name: "Profil", path: "/profile" },
    { name: "Pengaturan", path: "/settings" },
  ];

  return (
    <aside className="sidebar">
      <h2 className="sidebar-title">VELTRI</h2>

      <nav className="sidebar-menu">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>

      <NavLink to="/login" className="nav-link">
        Keluar
      </NavLink>
    </aside>
  );
}

export default Sidebar;
