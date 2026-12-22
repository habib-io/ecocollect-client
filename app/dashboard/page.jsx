"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ClipboardList, Clock, CalendarCheck, BadgeCheck, Scale, Wallet } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { bdt, dt } from "@/lib/format";
import { STATUSES } from "@/lib/constants";
import StatusBadge from "@/components/StatusBadge";

export default function CustomerOverview() {
  const [s, setS] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/requests/my/stats")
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
        <div className="h-64 bg-gray-200 animate-pulse rounded-xl" />
      </div>
    );
  }
  if (!s) return <p>Could not load dashboard.</p>;

  const cards = [
    { label: "Total Requests", value: s.total, icon: ClipboardList },
    { label: "Pending Requests", value: s.pending, icon: Clock },
    { label: "Scheduled Pickups", value: s.scheduled, icon: CalendarCheck },
    { label: "Completed Collections", value: s.completed, icon: BadgeCheck },
    { label: "Total Waste Collected", value: `${s.totalWasteKg} kg`, icon: Scale },
    { label: "Total Amount Paid", value: bdt(s.totalPaid), icon: Wallet },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">My Dashboard</h1>
        <Link href="/dashboard/request-pickup" className="bg-green-600 text-white px-4 py-2 rounded">
          + New Pickup Request
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white border rounded-xl p-4 flex items-center gap-3">
            <c.icon className="w-9 h-9 text-green-600 shrink-0" />
            <div className="min-w-0">
              <p className="text-gray-500 text-sm">{c.label}</p>
              <p className="text-xl font-bold truncate">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="bg-white border rounded-xl p-4">
          <h2 className="font-bold mb-3">Request Status Overview</h2>
          {s.total === 0 ? (
            <p className="text-gray-500 text-sm">No requests yet.</p>
          ) : (
            <div className="space-y-2">
              {STATUSES.filter((st) => s.byStatus[st]).map((st) => (
                <div key={st}>
                  <div className="flex justify-between text-sm mb-1">
                    <StatusBadge status={st} />
                    <span>{s.byStatus[st]}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded">
                    <div className="h-2 bg-green-600 rounded" style={{ width: `${(s.byStatus[st] / s.total) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border rounded-xl p-4 overflow-x-auto">
          <h2 className="font-bold mb-3">Recent Requests</h2>
          {s.recent.length === 0 ? (
            <p className="text-gray-500 text-sm">No requests yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500">
                <tr><th className="py-2">Request</th><th>Date</th><th>Status</th></tr>
              </thead>
              <tbody>
                {s.recent.map((r) => (
                  <tr key={r._id} className="border-t">
                    <td className="py-2">
                      <Link href={`/dashboard/requests/${r._id}`} className="text-blue-600">{r.requestNumber}</Link>
                    </td>
                    <td>{dt(r.createdAt)}</td>
                    <td><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}