import { useState, useEffect } from "react";
import { api } from "../services/api";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement, Title
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const CATEGORIES = ["Food", "Travel", "Shopping", "Bills", "Health", "Education", "Entertainment", "Other"];
const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#f97316", "#6b7280"];

function StatCard({ label, value, color, icon }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-slate-400 text-sm">{label}</p>
          <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
        </div>
        <span className="text-3xl">{icon}</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);

  useEffect(() => {
    api.getExpenses().then(setExpenses).catch(() => {});
    api.getIncomes().then(setIncomes).catch(() => {});
    api.getBudgets().then(setBudgets).catch(() => {});
    api.getGoals().then(setGoals).catch(() => {});
  }, []);

  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalIncome = incomes.reduce((s, i) => s + Number(i.amount), 0);
  const balance = totalIncome - totalExpenses;

  const pieData = {
    labels: CATEGORIES,
    datasets: [{
      data: CATEGORIES.map(cat =>
        expenses.filter(e => e.category === cat).reduce((s, e) => s + Number(e.amount), 0)
      ),
      backgroundColor: COLORS,
      borderWidth: 0,
    }]
  };

  const monthLabels = [];
  const monthData = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    monthLabels.push(d.toLocaleString("default", { month: "short" }));
    const total = expenses
      .filter(e => {
        const ed = new Date(e.date);
        return ed.getMonth() === d.getMonth() && ed.getFullYear() === d.getFullYear();
      })
      .reduce((s, e) => s + Number(e.amount), 0);
    monthData.push(total);
  }

  const barData = {
    labels: monthLabels,
    datasets: [{
      label: "Expenses (₹)",
      data: monthData,
      backgroundColor: "#10b981",
      borderRadius: 8,
    }]
  };

  const barOptions = {
    responsive: true,
    plugins: { legend: { labels: { color: "#94a3b8" } } },
    scales: {
      x: { ticks: { color: "#94a3b8" }, grid: { color: "#1e293b" } },
      y: { ticks: { color: "#94a3b8" }, grid: { color: "#1e293b" } }
    }
  };

  const alerts = budgets.map(b => {
    const spent = expenses.filter(e => e.category === b.category).reduce((s, e) => s + Number(e.amount), 0);
    const pct = (spent / b.limit) * 100;
    return { ...b, spent, pct };
  }).filter(b => b.pct >= 70);

  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6">Dashboard</h2>

      {alerts.length > 0 && (
        <div className="mb-6 space-y-2">
          {alerts.map(a => (
            <div key={a._id} className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium ${
              a.pct >= 100
                ? "bg-red-500/10 border-red-500/30 text-red-400"
                : "bg-yellow-500/10 border-yellow-500/30 text-yellow-400"
            }`}>
              <span>{a.pct >= 100 ? "🚨" : "⚠️"}</span>
              <span>{a.category} budget: ₹{a.spent.toFixed(0)} spent of ₹{a.limit} limit ({a.pct.toFixed(0)}%)</span>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Income" value={`₹${totalIncome.toLocaleString()}`} color="text-emerald-400" icon="💰" />
        <StatCard label="Total Expenses" value={`₹${totalExpenses.toLocaleString()}`} color="text-red-400" icon="💸" />
        <StatCard label="Balance" value={`₹${balance.toLocaleString()}`} color={balance >= 0 ? "text-emerald-400" : "text-red-400"} icon="🏦" />
        <StatCard label="Active Goals" value={goals.length} color="text-blue-400" icon="🎯" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-4">Expense by Category</h3>
          <div className="max-w-xs mx-auto">
            <Pie data={pieData} options={{ plugins: { legend: { labels: { color: "#94a3b8" } } } }} />
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-4">Monthly Expenses (Last 6 Months)</h3>
          <Bar data={barData} options={barOptions} />
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h3 className="text-white font-semibold mb-4">Recent Expenses</h3>
        {expenses.length === 0 ? (
          <p className="text-slate-500 text-sm">No expenses yet. Add your first expense!</p>
        ) : (
          <div className="space-y-3">
            {expenses.slice(0, 5).map((e) => (
              <div key={e._id} className="flex justify-between items-center py-2 border-b border-slate-800">
                <div>
                  <p className="text-white text-sm font-medium">{e.title}</p>
                  <p className="text-slate-500 text-xs">{e.category} • {new Date(e.date).toLocaleDateString()}</p>
                </div>
                <span className="text-red-400 font-semibold">-₹{e.amount}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}