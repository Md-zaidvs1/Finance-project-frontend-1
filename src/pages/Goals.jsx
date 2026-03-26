import { useState, useEffect } from "react";
import { api } from "../services/api";

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [addSavingsId, setAddSavingsId] = useState(null);
  const [savingsAmount, setSavingsAmount] = useState("");
  const [form, setForm] = useState({
    name: "", targetAmount: "", savedAmount: "", deadline: "", description: ""
  });

  useEffect(() => {
    api.getGoals().then(setGoals).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newGoal = await api.addGoal(form);
    setGoals([...goals, newGoal]);
    setForm({ name: "", targetAmount: "", savedAmount: "", deadline: "", description: "" });
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    await api.deleteGoal(id);
    setGoals(goals.filter(g => g._id !== id));
  };

  const handleAddSavings = async (goal) => {
    const updated = await api.updateGoal(goal._id, {
      savedAmount: Number(goal.savedAmount) + Number(savingsAmount)
    });
    setGoals(goals.map(g => g._id === goal._id ? updated : g));
    setSavingsAmount("");
    setAddSavingsId(null);
  };

  const daysLeft = (deadline) => {
    const diff = new Date(deadline) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Financial Goals</h2>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl text-sm font-medium transition-all">+ Add Goal</button>
      </div>

      {showForm && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
          <h3 className="text-white font-semibold mb-4">New Financial Goal</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder="Goal name (e.g. Vacation to Goa)" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
            <input required type="number" placeholder="Target Amount (₹)" value={form.targetAmount}
              onChange={e => setForm({ ...form, targetAmount: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
            <input type="number" placeholder="Already Saved (₹)" value={form.savedAmount}
              onChange={e => setForm({ ...form, savedAmount: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
            <input required type="date" value={form.deadline}
              onChange={e => setForm({ ...form, deadline: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500" />
            <textarea placeholder="Description (optional)" value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 md:col-span-2 resize-none h-20" />
            <div className="flex gap-3 md:col-span-2">
              <button type="submit" className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl text-sm font-medium transition-all">Save Goal</button>
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {goals.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center">
          <p className="text-4xl mb-3">🎯</p>
          <p className="text-slate-500">No goals yet. Set your first financial goal!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.map(g => {
            const pct = Math.min((g.savedAmount / g.targetAmount) * 100, 100);
            const days = daysLeft(g.deadline);
            const remaining = g.targetAmount - g.savedAmount;
            const isCompleted = g.savedAmount >= g.targetAmount;

            return (
              <div key={g._id} className={`bg-slate-900 border rounded-2xl p-6 ${isCompleted ? "border-emerald-500/50" : "border-slate-800"}`}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-white font-semibold">{g.name}</h3>
                    {g.description && <p className="text-slate-500 text-xs mt-0.5">{g.description}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    {isCompleted && <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full">✅ Completed!</span>}
                    <button onClick={() => handleDelete(g._id)} className="text-slate-600 hover:text-red-400 text-xs transition-all">✕</button>
                  </div>
                </div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-emerald-400 font-semibold">₹{Number(g.savedAmount).toLocaleString()}</span>
                  <span className="text-slate-500">of ₹{Number(g.targetAmount).toLocaleString()}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 mb-3">
                  <div className="h-2 rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
                </div>
                <div className="flex justify-between text-xs text-slate-500 mb-4">
                  <span>{pct.toFixed(0)}% complete</span>
                  <span className={days < 0 ? "text-red-400" : days < 30 ? "text-yellow-400" : "text-slate-400"}>
                    {days < 0 ? "Overdue!" : `${days} days left`}
                  </span>
                  <span>Need: ₹{remaining > 0 ? remaining.toLocaleString() : 0}</span>
                </div>
                {!isCompleted && (
                  addSavingsId === g._id ? (
                    <div className="flex gap-2">
                      <input type="number" placeholder="Amount to add" value={savingsAmount}
                        onChange={e => setSavingsAmount(e.target.value)}
                        className="bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-3 py-2 text-sm flex-1 focus:outline-none focus:border-emerald-500" />
                      <button onClick={() => handleAddSavings(g)} className="px-3 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl text-sm transition-all">Add</button>
                      <button onClick={() => setAddSavingsId(null)} className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">✕</button>
                    </div>
                  ) : (
                    <button onClick={() => setAddSavingsId(g._id)} className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">
                      + Add Savings
                    </button>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}