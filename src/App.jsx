import { useState } from "react";
import Dashboard from "./pages/Dashboard";
import Expenses from "./pages/Expenses";
import Budgets from "./pages/Budgets";
import Goals from "./pages/Goals";
import Income from "./pages/Income";
import Reports from "./pages/Reports";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { id: "expenses", label: "Expenses", icon: "💸" },
  { id: "income", label: "Income", icon: "💰" },
  { id: "budgets", label: "Budgets", icon: "📋" },
  { id: "goals", label: "Goals", icon: "🎯" },
  { id: "reports", label: "Reports", icon: "📈" },
];

function MainApp() {
  const [activePage, setActivePage] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();

  const renderPage = () => {
    switch (activePage) {
      case "dashboard": return <Dashboard />;
      case "expenses": return <Expenses />;
      case "income": return <Income />;
      case "budgets": return <Budgets />;
      case "goals": return <Goals />;
      case "reports": return <Reports />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans">
      {/* Sidebar */}
      <aside className="fixed top-0 left-0 h-full w-64 bg-slate-900 border-r border-slate-800 z-50 hidden md:flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold text-emerald-400">💰 SpendSense</h1>
          <p className="text-xs text-slate-500 mt-1">Smart Personal Finance Manager</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activePage === item.id
                  ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        {/* User info + Logout */}
        <div className="p-4 border-t border-slate-800">
          <p className="text-xs text-slate-400 mb-2">👤 {user?.name}</p>
          <button
            onClick={logout}
            className="w-full bg-red-500 hover:bg-red-600 text-white text-sm py-2 rounded-lg font-medium transition-all"
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-50 bg-slate-900 border-b border-slate-800 px-4 py-3 flex justify-between items-center">
        <h1 className="text-lg font-bold text-emerald-400">💰 SpendSense</h1>
        <button onClick={() => setMenuOpen(!menuOpen)} className="text-white text-2xl">☰</button>
      </header>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-slate-900 pt-16">
          <nav className="p-4 space-y-2">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => { setActivePage(item.id); setMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activePage === item.id
                    ? "bg-emerald-500 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <span>{item.icon}</span>
                {item.label}
              </button>
            ))}
            {/* Mobile Logout */}
            <button
              onClick={logout}
              className="w-full bg-red-500 hover:bg-red-600 text-white text-sm py-3 rounded-xl font-medium mt-4"
            >
              🚪 Logout
            </button>
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="md:ml-64 pt-16 md:pt-0 min-h-screen">
        <div className="p-4 md:p-8">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/*" element={
          <ProtectedRoute>
            <MainApp />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;