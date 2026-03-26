import { useState, useEffect } from "react";
import { api } from "../services/api";

const CATEGORIES = ["Food", "Travel", "Shopping", "Bills", "Health", "Education", "Entertainment", "Other"];

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "", amount: "", category: "Food",
    description: "", date: new Date().toISOString().split("T")[0],
    isRecurring: false, recurringFrequency: ""
  });

  useEffect(() => {
    api.getExpenses().then(setExpenses).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newExpense = await api.addExpense(form);
    setExpenses([newExpense, ...expenses]);
    setForm({
      title: "", amount: "", category: "Food", description: "",
      date: new Date().toISOString().split("T")[0], isRecurring: false, recurringFrequency: ""
    });
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    await api.deleteExpense(id);
    setExpenses(expenses.filter(e => e._id !== id));
  };

  const filtered = filter === "All" ? expenses : expenses.filter(e => e.category === filter);
  const total = filtered.reduce((s, e) => s + Number(e.amount), 0);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Expenses</h2>
        <div className="flex gap-2">
          <button onClick={() => api.exportCSV()} className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">📥 CSV</button>
          <button onClick={() => api.exportPDF()} className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">📄 PDF</button>
          <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl text-sm font-medium transition-all">+ Add Expense</button>
        </div>
      </div>

      {showForm && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
          <h3 className="text-white font-semibold mb-4">New Expense</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder="Title" value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
            <input required type="number" placeholder="Amount (₹)" value={form.amount}
              onChange={e => setForm({ ...form, amount: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500">
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <input type="date" value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
            <textarea placeholder="Description (optional)" value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 md:col-span-2 resize-none h-20" />
            <div className="flex items-center gap-3 md:col-span-2">
              <input type="checkbox" id="recurring" checked={form.isRecurring}
                onChange={e => setForm({ ...form, isRecurring: e.target.checked })}
                className="w-4 h-4 accent-emerald-500" />
              <label htmlFor="recurring" className="text-slate-400 text-sm">Recurring expense</label>
              {form.isRecurring && (
                <select value={form.recurringFrequency}
                  onChange={e => setForm({ ...form, recurringFrequency: e.target.value })}
                  className="bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-500">
                  <option value="monthly">Monthly</option>
                  <option value="weekly">Weekly</option>
                  <option value="yearly">Yearly</option>
                </select>
              )}
            </div>
            <div className="flex gap-3 md:col-span-2">
              <button type="submit" className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl text-sm font-medium transition-all">Save Expense</button>
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
        <div className="flex flex-wrap gap-2">
          {["All", ...CATEGORIES].map(c => (
            <button key={c} onClick={() => setFilter(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === c ? "bg-emerald-500 text-white" : "bg-slate-800 text-slate-400 hover:text-white"
              }`}>
              {c}
            </button>
          ))}
        </div>
        <p className="text-slate-400 text-sm">Total: <span className="text-red-400 font-semibold">₹{total.toLocaleString()}</span></p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <p className="text-slate-500 text-sm p-6">No expenses found.</p>
        ) : (
          filtered.map((e) => (
            <div key={e._id} className="flex justify-between items-start px-6 py-4 border-b border-slate-800 last:border-0 hover:bg-slate-800/50 transition-all">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-white text-sm font-medium">{e.title}</p>
                  {e.isRecurring && (
                    <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">🔄 {e.recurringFrequency}</span>
                  )}
                </div>
                <p className="text-slate-500 text-xs mt-0.5">{e.category} • {new Date(e.date).toLocaleDateString()}</p>
                {e.description && <p className="text-slate-400 text-xs mt-1">{e.description}</p>}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-red-400 font-semibold">-₹{e.amount}</span>
                <button onClick={() => handleDelete(e._id)} className="text-slate-600 hover:text-red-400 text-xs transition-all">✕</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}