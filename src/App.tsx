
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/login";
import Register from "./pages/register";
import Dashboard from "./pages/dashboard";
import Category from "./pages/category";
import Transaction from "./pages/transaction";
import Budget from "./pages/budget";
import Report from "./pages/report";
import Profile from "./pages/profile";
import Settings from "./pages/settings";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/categories" element={<Category />} />
      <Route path="/transactions" element={<Transaction />} />
      <Route path="/budgets" element={<Budget />} />
      <Route path="/reports" element={<Report />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  );
}

export default App;
