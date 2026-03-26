function ExpenseFilter({ setFilter }) {

  return (
    <div className="bg-white p-4 rounded shadow mb-4">

      <h2 className="font-semibold mb-2">
        Filter by Category
      </h2>

      <select
        className="border p-2 w-full"
        onChange={(e) => setFilter(e.target.value)}
      >
        <option value="All">All</option>
        <option value="Food">Food</option>
        <option value="Travel">Travel</option>
        <option value="Shopping">Shopping</option>
        <option value="Bills">Bills</option>
      </select>

    </div>
  );
}

export default ExpenseFilter;