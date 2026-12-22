"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export default function OperatorDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`/api/operators/${id}`)
      .then(setData)
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="h-40 bg-gray-200 animate-pulse rounded-xl" />;
  if (!data) return <p>Operator not found.</p>;

  const { operator, stats, requests } = data;

  return (
    <div className="space-y-5">
      <Link href="/admin/operators" className="text-blue-600">&larr; Back to operators</Link>

      <div className="bg-white border rounded-xl p-5">
        <h1 className="text-2xl font-bold">{operator.name}</h1>
        <p className="text-gray-600">{operator.email} | {operator.phone || "No phone"}</p>
        <span className={`inline-block mt-2 px-2 py-1 rounded text-xs ${operator.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
          {operator.isActive ? "Active" : "Inactive"}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Total requests" value={stats.total} />
        <Stat label="Completed" value={stats.byStatus.COMPLETED || 0} />
        <Stat label="Scheduled" value={stats.byStatus.SCHEDULED || 0} />
        <Stat label="Collected weight" value={`${stats.totalWeightKg} kg`} />
      </div>

      <div className="bg-white border rounded-xl overflow-x-auto">
        <h2 className="font-bold p-4">Assigned requests</h2>
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">Request</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Status</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Fee</th>
            </tr>
          </thead>
          <tbody>
            {requests.length === 0 ? (
              <tr><td colSpan={5} className="p-6 text-center text-gray-500">No assigned requests yet</td></tr>
            ) : (
              requests.map((r) => (
                <tr key={r._id} className="border-t">
                  <td className="p-3">{r.requestNumber}</td>
                  <td className="p-3">{r.customerName}</td>
                  <td className="p-3">{r.status}</td>
                  <td className="p-3">{r.paymentStatus}</td>
                  <td className="p-3">{r.finalFee ?? r.estimatedFee ?? "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="bg-white border rounded-xl p-4">
      <p className="text-gray-500 text-sm">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}