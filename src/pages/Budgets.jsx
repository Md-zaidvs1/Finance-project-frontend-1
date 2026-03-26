import { useState, useEffect } from "react";
import { api } from "../services/api";

const CATEGORIES = ["Food", "Travel", "Shopping", "Bills", "Health", "Education", "Entertainment", "Other"];

export default function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ category: "Food", limit: "", period: "monthly" });

  useEffect(() => {
    api.getBudgets().then(setBudgets).catch(() => {});
    api.getExpenses().then(setExpenses).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newBudget = await api.addBudget(form);
    setBudgets([...budgets, newBudget]);
    setForm({ category: "Food", limit: "", period: "monthly" });
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    await api.deleteBudget(id);
    setBudgets(budgets.filter(b => b._id !== id));
  };

  const getSpent = (category) =>
    expenses.filter(e => e.category === category).reduce((s, e) => s + Number(e.amount), 0);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Budgets</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl text-sm font-medium transition-all">+ Set Budget</button>
      </div>

      {showForm && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
          <h3 className="text-white font-semibold mb-4">New Budget</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500">
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <input required type="number" placeholder="Spending Limit (₹)" value={form.limit}
              onChange={e => setForm({ ...form, limit: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
            <select value={form.period} onChange={e => setForm({ ...form, period: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500">
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
            <div className="flex gap-3 md:col-span-3">
              <button type="submit" className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl text-sm font-medium transition-all">Save Budget</button>
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {budgets.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center">
          <p className="text-slate-500">No budgets set yet. Create one to start monitoring your spending!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map(b => {
            const spent = getSpent(b.category);
            const pct = Math.min((spent / b.limit) * 100, 100);
            const remaining = b.limit - spent;
            const isOver = spent > b.limit;
            const isWarning = pct >= 70 && !isOver;

            return (
              <div key={b._id} className={`bg-slate-900 border rounded-2xl p-6 ${isOver ? "border-red-500/50" : isWarning ? "border-yellow-500/50" : "border-slate-800"}`}>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-white font-semibold">{b.category}</h3>
                    <p className="text-slate-500 text-xs capitalize">{b.period} budget</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isOver && <span className="text-xs text-red-400 bg-red-500/10 px-2 py-1 rounded-full">🚨 Over Budget</span>}
                    {isWarning && <span className="text-xs text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded-full">⚠️ Near Limit</span>}
                    <button onClick={() => handleDelete(b._id)} className="text-slate-600 hover:text-red-400 text-xs transition-all">✕</button>
                  </div>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 mb-3">
                  <div className={`h-2 rounded-full transition-all ${isOver ? "bg-red-500" : isWarning ? "bg-yellow-500" : "bg-emerald-500"}`}
                    style={{ width: `${pct}%` }} />
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Spent: <span className={isOver ? "text-red-400" : "text-white"}>₹{spent.toLocaleString()}</span></span>
                  <span className="text-slate-400">Limit: <span className="text-white">₹{b.limit.toLocaleString()}</span></span>
                  <span className="text-slate-400">Left: <span className={remaining < 0 ? "text-red-400" : "text-emerald-400"}>₹{remaining.toLocaleString()}</span></span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}