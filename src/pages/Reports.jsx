import { useState, useEffect } from "react";
import { api } from "../services/api";
import { Pie, Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, Title, Filler
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Filler);

const CATEGORIES = ["Food", "Travel", "Shopping", "Bills", "Health", "Education", "Entertainment", "Other"];
const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#f97316", "#6b7280"];

export default function Reports() {
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [activeTab, setActiveTab] = useState("expense");

  useEffect(() => {
    api.getExpenses().then(setExpenses).catch(() => {});
    api.getIncomes().then(setIncomes).catch(() => {});
    api.getBudgets().then(setBudgets).catch(() => {});
  }, []);

  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalIncome = incomes.reduce((s, i) => s + Number(i.amount), 0);
  const balance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? ((balance / totalIncome) * 100).toFixed(1) : 0;

  const monthLabels = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    monthLabels.push(d.toLocaleString("default", { month: "short", year: "2-digit" }));
  }

  const getMonthlyData = (items) =>
    monthLabels.map((_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - (5 - i));
      return items
        .filter(item => {
          const id = new Date(item.date);
          return id.getMonth() === d.getMonth() && id.getFullYear() === d.getFullYear();
        })
        .reduce((s, item) => s + Number(item.amount), 0);
    });

  const lineData = {
    labels: monthLabels,
    datasets: [
      { label: "Income", data: getMonthlyData(incomes), borderColor: "#10b981", backgroundColor: "rgba(16,185,129,0.1)", fill: true, tension: 0.4 },
      { label: "Expenses", data: getMonthlyData(expenses), borderColor: "#ef4444", backgroundColor: "rgba(239,68,68,0.1)", fill: true, tension: 0.4 }
    ]
  };

  const pieData = {
    labels: CATEGORIES,
    datasets: [{
      data: CATEGORIES.map(cat => expenses.filter(e => e.category === cat).reduce((s, e) => s + Number(e.amount), 0)),
      backgroundColor: COLORS,
      borderWidth: 0,
    }]
  };

  const budgetBarData = {
    labels: budgets.map(b => b.category),
    datasets: [
      { label: "Spent (₹)", data: budgets.map(b => expenses.filter(e => e.category === b.category).reduce((s, e) => s + Number(e.amount), 0)), backgroundColor: "#ef4444", borderRadius: 6 },
      { label: "Budget Limit (₹)", data: budgets.map(b => b.limit), backgroundColor: "#10b981", borderRadius: 6 }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { labels: { color: "#94a3b8", font: { size: 11 } } } },
    scales: {
      x: { ticks: { color: "#94a3b8" }, grid: { color: "#1e293b" } },
      y: { ticks: { color: "#94a3b8" }, grid: { color: "#1e293b" } }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Financial Reports</h2>
        <div className="flex gap-2">
          <button onClick={() => api.exportCSV()} className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">📥 CSV</button>
          <button onClick={() => api.exportPDF()} className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">📄 PDF</button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Income", value: `₹${totalIncome.toLocaleString()}`, color: "text-emerald-400" },
          { label: "Total Expenses", value: `₹${totalExpenses.toLocaleString()}`, color: "text-red-400" },
          { label: "Net Balance", value: `₹${balance.toLocaleString()}`, color: balance >= 0 ? "text-emerald-400" : "text-red-400" },
          { label: "Savings Rate", value: `${savingsRate}%`, color: "text-blue-400" },
        ].map(card => (
          <div key={card.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-center">
            <p className="text-slate-500 text-xs mb-1">{card.label}</p>
            <p className={`text-xl font-bold ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
        <h3 className="text-white font-semibold mb-4">Income vs Expenses (Last 6 Months)</h3>
        <Line data={lineData} options={chartOptions} />
      </div>

      <div className="flex gap-2 mb-4">
        {[{ id: "expense", label: "Expense Report" }, { id: "budget", label: "Budget Report" }, { id: "income", label: "Income Report" }].map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === t.id ? "bg-emerald-500 text-white" : "bg-slate-800 text-slate-400 hover:text-white"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "expense" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-4">Expense by Category</h3>
              <div className="max-w-xs mx-auto">
                <Pie data={pieData} options={{ plugins: { legend: { labels: { color: "#94a3b8" } } } }} />
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-4">Category Breakdown</h3>
              <div className="space-y-3">
                {CATEGORIES.map((cat, i) => {
                  const spent = expenses.filter(e => e.category === cat).reduce((s, e) => s + Number(e.amount), 0);
                  if (spent === 0) return null;
                  const pct = totalExpenses > 0 ? (spent / totalExpenses * 100).toFixed(1) : 0;
                  return (
                    <div key={cat}>
                      <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>{cat}</span>
                        <span>₹{spent.toLocaleString()} ({pct}%)</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-1.5">
                        <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, backgroundColor: COLORS[i] }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800">
              <h3 className="text-white font-semibold">All Expenses</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-slate-500 text-xs border-b border-slate-800">
                    <th className="text-left px-6 py-3">Title</th>
                    <th className="text-left px-6 py-3">Category</th>
                    <th className="text-left px-6 py-3">Date</th>
                    <th className="text-left px-6 py-3">Description</th>
                    <th className="text-right px-6 py-3">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map(e => (
                    <tr key={e._id} className="border-b border-slate-800 hover:bg-slate-800/50">
                      <td className="px-6 py-3 text-white">{e.title}</td>
                      <td className="px-6 py-3 text-slate-400">{e.category}</td>
                      <td className="px-6 py-3 text-slate-400">{new Date(e.date).toLocaleDateString()}</td>
                      <td className="px-6 py-3 text-slate-500">{e.description || "-"}</td>
                      <td className="px-6 py-3 text-red-400 text-right font-medium">-₹{e.amount}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-800">
                    <td colSpan={4} className="px-6 py-3 text-white font-semibold">Total</td>
                    <td className="px-6 py-3 text-red-400 text-right font-bold">-₹{totalExpenses.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "budget" && (
        <div className="space-y-6">
          {budgets.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center">
              <p className="text-slate-500">No budgets set yet.</p>
            </div>
          ) : (
            <>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-white font-semibold mb-4">Budget vs Actual Spending</h3>
                <Bar data={budgetBarData} options={chartOptions} />
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800">
                  <h3 className="text-white font-semibold">Budget Adherence</h3>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-slate-500 text-xs border-b border-slate-800">
                      <th className="text-left px-6 py-3">Category</th>
                      <th className="text-left px-6 py-3">Budget</th>
                      <th className="text-left px-6 py-3">Spent</th>
                      <th className="text-left px-6 py-3">Remaining</th>
                      <th className="text-left px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {budgets.map(b => {
                      const spent = expenses.filter(e => e.category === b.category).reduce((s, e) => s + Number(e.amount), 0);
                      const remaining = b.limit - spent;
                      const over = spent > b.limit;
                      return (
                        <tr key={b._id} className="border-b border-slate-800 hover:bg-slate-800/50">
                          <td className="px-6 py-3 text-white">{b.category}</td>
                          <td className="px-6 py-3 text-slate-400">₹{b.limit.toLocaleString()}</td>
                          <td className={`px-6 py-3 font-medium ${over ? "text-red-400" : "text-white"}`}>₹{spent.toLocaleString()}</td>
                          <td className={`px-6 py-3 font-medium ${remaining < 0 ? "text-red-400" : "text-emerald-400"}`}>₹{remaining.toLocaleString()}</td>
                          <td className="px-6 py-3">
                            <span className={`text-xs px-2 py-1 rounded-full ${over ? "bg-red-500/10 text-red-400" : "bg-emerald-500/10 text-emerald-400"}`}>
                              {over ? "Over Budget" : "Within Budget"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {activeTab === "income" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800">
            <h3 className="text-white font-semibold">Income Sources</h3>
          </div>
          {incomes.length === 0 ? (
            <p className="text-slate-500 text-sm p-6">No income recorded yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-500 text-xs border-b border-slate-800">
                  <th className="text-left px-6 py-3">Source</th>
                  <th className="text-left px-6 py-3">Date</th>
                  <th className="text-left px-6 py-3">Description</th>
                  <th className="text-right px-6 py-3">Amount</th>
                </tr>
              </thead>
              <tbody>
                {incomes.map(i => (
                  <tr key={i._id} className="border-b border-slate-800 hover:bg-slate-800/50">
                    <td className="px-6 py-3 text-white">{i.source}</td>
                    <td className="px-6 py-3 text-slate-400">{new Date(i.date).toLocaleDateString()}</td>
                    <td className="px-6 py-3 text-slate-500">{i.description || "-"}</td>
                    <td className="px-6 py-3 text-emerald-400 text-right font-medium">+₹{i.amount}</td>
                  </tr>
                ))}
                <tr className="bg-slate-800">
                  <td colSpan={3} className="px-6 py-3 text-white font-semibold">Total</td>
                  <td className="px-6 py-3 text-emerald-400 text-right font-bold">+₹{totalIncome.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}