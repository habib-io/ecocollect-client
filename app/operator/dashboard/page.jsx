"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { apiFetch } from "@/lib/api";

const COLORS = ["#16a34a", "#0ea5e9", "#f59e0b", "#a855f7", "#ef4444", "#14b8a6", "#64748b"];

export default function OperatorDashboard() {
  const [s, setS] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/operator/requests/stats")
      .then(setS)
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-24 bg-gray-200 animate-pulse rounded-xl" />)}
        </div>
        <div className="h-72 bg-gray-200 animate-pulse rounded-xl" />
      </div>
    );
  }
  if (!s) return <p>Could not load dashboard.</p>;

  const cards = [
    { label: "Total Assigned Requests", value: s.total },
    { label: "New Assigned Requests", value: s.newAssigned },
    { label: "Scheduled Pickups", value: s.scheduled },
    { label: "Collected Requests", value: s.collected },
    { label: "Completed Requests", value: s.completed },
    { label: "Total Collected Weight", value: `${s.totalWeightKg} kg` },
  ];

  const Empty = () => <p className="text-gray-500 text-sm">No data yet.</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Operator Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white border rounded-xl p-4">
            <p className="text-gray-500 text-sm">{c.label}</p>
            <p className="text-2xl font-bold mt-1">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="bg-white border rounded-xl p-4">
          <h2 className="font-bold mb-3">Collection Statistics (by status)</h2>
          {s.statusChart.length === 0 ? <Empty /> : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={s.statusChart}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#16a34a" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white border rounded-xl p-4">
          <h2 className="font-bold mb-3">Waste Category Distribution (kg)</h2>
          {s.categoryChart.length === 0 ? <Empty /> : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={s.categoryChart} dataKey="kg" nameKey="name" outerRadius={90} label>
                    {s.categoryChart.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white border rounded-xl p-4 lg:col-span-2">
          <h2 className="font-bold mb-3">Total Collected Waste Weight (kg per month)</h2>
          {s.monthlyChart.length === 0 ? <Empty /> : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={s.monthlyChart}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="kg" fill="#0ea5e9" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}