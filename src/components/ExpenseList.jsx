function ExpenseList({ expenses, deleteExpense }) {

  return (
    <div className="bg-white p-4 rounded shadow">

      <h2 className="text-lg font-semibold mb-2">
        Expense List
      </h2>

      {expenses.length === 0 ? (
        <p>No expenses added</p>
      ) : (
        expenses.map((expense, index) => (
          <div
            key={index}
            className="flex justify-between border-b py-2"
          >
            <span>
              {expense.title} - ₹{expense.amount} ({expense.category})
            </span>

            <button
              onClick={() => deleteExpense(index)}
              className="text-red-500"
            >
              Delete
            </button>
          </div>
        ))
      )}

    </div>
  );
}

export default ExpenseList;