import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

function ExpenseChart({ expenses }) {

  const categories = ["Food", "Travel", "Shopping", "Bills"];

  const data = {
    labels: categories,
    datasets: [
      {
        data: categories.map((cat) =>
          expenses
            .filter((e) => e.category === cat)
            .reduce((sum, e) => sum + Number(e.amount), 0)
        ),
        backgroundColor: [
          "#f87171",
          "#60a5fa",
          "#34d399",
          "#fbbf24"
        ]
      }
    ]
  };

  return (
    <div className="bg-white p-4 rounded shadow mb-4">
      <Pie data={data} />
    </div>
  );
}

export default ExpenseChart;