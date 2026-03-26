const BASE = "https://personal-finance-manager-backend-1-lkl8.onrender.com/api";

const getToken = () => localStorage.getItem("token");

const authHeaders = () => ({
  "Content-Type": "application/json",
  "Authorization": `Bearer ${getToken()}`
});

export const api = {
  // Expenses
  getExpenses: () => fetch(`${BASE}/expenses`, { headers: authHeaders() }).then(r => r.json()),
  addExpense: (data) => fetch(`${BASE}/expenses`, { method: "POST", headers: authHeaders(), body: JSON.stringify(data) }).then(r => r.json()),
  deleteExpense: (id) => fetch(`${BASE}/expenses/${id}`, { method: "DELETE", headers: authHeaders() }).then(r => r.json()),
  exportCSV: () => window.open(`${BASE}/expenses/export/csv?token=${getToken()}`, "_blank"),
  exportPDF: () => window.open(`${BASE}/expenses/export/pdf?token=${getToken()}`, "_blank"),

  // Budgets
  getBudgets: () => fetch(`${BASE}/budgets`, { headers: authHeaders() }).then(r => r.json()),
  addBudget: (data) => fetch(`${BASE}/budgets`, { method: "POST", headers: authHeaders(), body: JSON.stringify(data) }).then(r => r.json()),
  deleteBudget: (id) => fetch(`${BASE}/budgets/${id}`, { method: "DELETE", headers: authHeaders() }).then(r => r.json()),

  // Goals
  getGoals: () => fetch(`${BASE}/goals`, { headers: authHeaders() }).then(r => r.json()),
  addGoal: (data) => fetch(`${BASE}/goals`, { method: "POST", headers: authHeaders(), body: JSON.stringify(data) }).then(r => r.json()),
  updateGoal: (id, data) => fetch(`${BASE}/goals/${id}`, { method: "PUT", headers: authHeaders(), body: JSON.stringify(data) }).then(r => r.json()),
  deleteGoal: (id) => fetch(`${BASE}/goals/${id}`, { method: "DELETE", headers: authHeaders() }).then(r => r.json()),

  // Incomes
  getIncomes: () => fetch(`${BASE}/incomes`, { headers: authHeaders() }).then(r => r.json()),
  addIncome: (data) => fetch(`${BASE}/incomes`, { method: "POST", headers: authHeaders(), body: JSON.stringify(data) }).then(r => r.json()),
  deleteIncome: (id) => fetch(`${BASE}/incomes/${id}`, { method: "DELETE", headers: authHeaders() }).then(r => r.json()),
};