"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { apiFetch } from "@/lib/api";
import { bdt } from "@/lib/format";

const COLORS = ["#16a34a", "#0ea5e9", "#f59e0b", "#a855f7", "#ef4444", "#14b8a6", "#64748b", "#ec4899"];

function Box({ title, empty, children }) {
  return (
    <div className="bg-white border rounded-xl p-4 min-w-0">
      <h2 className="font-bold mb-3">{title}</h2>
      {empty ? <p className="text-gray-500 text-sm">No data yet.</p> : children}
    </div>
  );
}

function Bars({ title, data, color, label }) {
  return (
    <Box title={title} empty={data.every((d) => !d.value)}>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="value" name={label} fill={color} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Box>
  );
}

function Donut({ title, data }) {
  return (
    <Box title={title} empty={data.every((d) => !d.value)}>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80}>
              {data.map((d, i) => <Cell key={d.name} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Box>
  );
}

function Table({ title, heads, rows }) {
  return (
    <Box title={title} empty={rows.length === 0}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>{heads.map((h) => <th key={h} className="p-2">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-t">
                {row.map((cell, j) => <td key={j} className="p-2">{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Box>
  );
}

export default function AdminDashboard() {
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/admin/dashboard")
      .then(setD)
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(9)].map((_, i) => <div key={i} className="h-24 bg-gray-200 animate-pulse rounded-xl" />)}
      </div>
    );
  }
  if (!d) return <p>Could not load dashboard.</p>;

  const c = d.cards;
  const cards = [
    ["Total Customers", c.customers],
    ["Total Operators", c.operators],
    ["Total Collection Requests", c.requests],
    ["Pending Requests", c.pending],
    ["Scheduled Pickups", c.scheduled],
    ["Completed Requests", c.completed],
    ["Total Waste Collected", `${c.collectedKg} kg`],
    ["Total Recycled Waste", `${c.recycledKg} kg`],
    ["Total Revenue", bdt(c.revenue)],
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(([label, value]) => (
          <div key={label} className="bg-white border rounded-xl p-4">
            <p className="text-gray-500 text-sm">{label}</p>
            <p className="text-xl md:text-2xl font-bold mt-1 break-words">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Bars title="Monthly Collection Requests" data={d.monthlyRequests} color="#16a34a" label="Requests" />
        <Bars title="Monthly Revenue (BDT)" data={d.monthlyRevenue} color="#f59e0b" label="BDT" />
        <Bars title="Monthly Waste Collection (kg)" data={d.monthlyWaste} color="#0ea5e9" label="kg" />
        <Donut title="Waste Category Distribution (kg)" data={d.categories} />
        <Donut title="Recycled vs Non-Recycled (kg)" data={d.recycling} />
        <Donut title="Request Status Distribution" data={d.statuses} />
        <Table
          title="Area-wise Collection"
          heads={["Area", "Requests", "Collected (kg)"]}
          rows={d.areas.map((a) => [a.name, a.requests, a.kg])}
        />
        <Table
          title="Recycling Center Performance"
          heads={["Center", "Processed", "Recycled", "Non-recycled"]}
          rows={d.centers.map((x) => [x.name, x.processed, x.recycled, x.non])}
        />
      </div>
    </div>
  );
}