import { useEffect, useState } from "react";
import { getInsights } from "../api/api";
import { Pie } from "react-chartjs-2";
import { Chart, ArcElement, Tooltip, Legend } from "chart.js";

Chart.register(ArcElement, Tooltip, Legend);

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const employeeId = "EMP001";

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await getInsights(employeeId);
      setData(res);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    }
  };

  // Prevent crash
  if (!data) {
    return (
      <div className="p-10 text-xl">
        Loading dashboard...
      </div>
    );
  }

  const {
    total_attempts = 0,
    average_score = 0,
    risk_level = "Low",
    weak_topics = []
  } = data;

  const riskColor =
    risk_level === "High"
      ? "bg-red-500"
      : risk_level === "Medium"
      ? "bg-yellow-500"
      : "bg-green-500";

  const pieData = {
    labels: weak_topics.map((t) => t.topic),
    datasets: [
      {
        data: weak_topics.map((t) => t.fail_count),
        backgroundColor: [
          "#ef4444",
          "#f59e0b",
          "#3b82f6",
          "#8b5cf6",
          "#10b981"
        ]
      }
    ]
  };

  return (
    <div className="p-8 space-y-8">

      <h1 className="text-3xl font-bold">
        Employee Performance Dashboard
      </h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        <div className="bg-white shadow-md rounded-xl p-6">
          <h2 className="text-sm text-gray-500">Total Attempts</h2>
          <p className="text-3xl font-bold">{total_attempts}</p>
        </div>

        <div className="bg-white shadow-md rounded-xl p-6">
          <h2 className="text-sm text-gray-500">Average Score</h2>
          <p className="text-3xl font-bold">{average_score}%</p>
        </div>

        <div className={`shadow-md rounded-xl p-6 text-white ${riskColor}`}>
          <h2 className="text-sm">Risk Level</h2>
          <p className="text-3xl font-bold">{risk_level}</p>
        </div>

      </div>

      {/* Progress Bar */}
      <div className="bg-white shadow-md rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-4">
          Performance Progress
        </h2>

        <div className="w-full bg-gray-200 rounded-full h-6">
          <div
            className="bg-blue-500 h-6 rounded-full text-center text-white text-sm flex items-center justify-center"
            style={{ width: `${average_score}%` }}
          >
            {average_score}%
          </div>
        </div>
      </div>

      {/* Weak Topics Pie */}
      {weak_topics.length > 0 && (
        <div className="bg-white shadow-md rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">
            Weak Topics Breakdown
          </h2>

          <div className="w-80">
            <Pie data={pieData} />
          </div>
        </div>
      )}

    </div>
  );
}