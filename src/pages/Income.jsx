import { useState, useEffect } from "react";
import { api } from "../services/api";

export default function Income() {
  const [incomes, setIncomes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    source: "", amount: "",
    date: new Date().toISOString().split("T")[0], description: ""
  });

  useEffect(() => {
    api.getIncomes().then(setIncomes).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newIncome = await api.addIncome(form);
    setIncomes([newIncome, ...incomes]);
    setForm({ source: "", amount: "", date: new Date().toISOString().split("T")[0], description: "" });
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    await api.deleteIncome(id);
    setIncomes(incomes.filter(i => i._id !== id));
  };

  const total = incomes.reduce((s, i) => s + Number(i.amount), 0);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Income</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl text-sm font-medium transition-all">+ Add Income</button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6 text-center">
        <p className="text-slate-400 text-sm">Total Income</p>
        <p className="text-3xl font-bold text-emerald-400 mt-1">₹{total.toLocaleString()}</p>
      </div>

      {showForm && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
          <h3 className="text-white font-semibold mb-4">Add Income</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder="Source (e.g. Salary, Freelance)" value={form.source}
              onChange={e => setForm({ ...form, source: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
            <input required type="number" placeholder="Amount (₹)" value={form.amount}
              onChange={e => setForm({ ...form, amount: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
            <input type="date" value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
            <input placeholder="Description (optional)" value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
            <div className="flex gap-3 md:col-span-2">
              <button type="submit" className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl text-sm font-medium transition-all">Save</button>
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        {incomes.length === 0 ? (
          <p className="text-slate-500 text-sm p-6">No income recorded yet.</p>
        ) : (
          incomes.map((i) => (
            <div key={i._id} className="flex justify-between items-start px-6 py-4 border-b border-slate-800 last:border-0 hover:bg-slate-800/50 transition-all">
              <div>
                <p className="text-white text-sm font-medium">{i.source}</p>
                <p className="text-slate-500 text-xs mt-0.5">{new Date(i.date).toLocaleDateString()}</p>
                {i.description && <p className="text-slate-400 text-xs mt-1">{i.description}</p>}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-emerald-400 font-semibold">+₹{i.amount}</span>
                <button onClick={() => handleDelete(i._id)} className="text-slate-600 hover:text-red-400 text-xs transition-all">✕</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}