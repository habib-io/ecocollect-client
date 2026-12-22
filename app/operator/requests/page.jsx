"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { dt } from "@/lib/format";
import { STATUSES } from "@/lib/constants";
import StatusBadge from "@/components/StatusBadge";

export default function OperatorRequests() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ search, status, sort, page, limit: 8 });
      const d = await apiFetch(`/api/operator/requests?${qs}`);
      setItems(d.items);
      setPages(d.pages);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [search, status, sort, page]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const reset = (fn) => (e) => { setPage(1); fn(e.target.value); };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">My Assigned Requests</h1>

      <div className="flex flex-wrap gap-2 mb-4">
        <input value={search} onChange={reset(setSearch)} placeholder="Request no. or customer..."
          className="border p-2 rounded bg-white" />
        <select value={status} onChange={reset(setStatus)} className="border p-2 rounded bg-white">
          <option value="">All status</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
        </select>
        <select value={sort} onChange={reset(setSort)} className="border p-2 rounded bg-white">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      <div className="bg-white border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">Request</th><th className="p-3">Customer</th><th className="p-3">Address</th>
              <th className="p-3">Preferred date</th><th className="p-3">Categories</th>
              <th className="p-3">Est. weight</th><th className="p-3">Status</th><th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(4)].map((_, i) => (
                <tr key={i}><td colSpan={8} className="p-3"><div className="h-8 bg-gray-200 animate-pulse rounded" /></td></tr>
              ))
            ) : items.length === 0 ? (
              <tr><td colSpan={8} className="p-6 text-center text-gray-500">No assigned requests</td></tr>
            ) : (
              items.map((r) => (
                <tr key={r._id} className="border-t">
                  <td className="p-3 font-medium whitespace-nowrap">{r.requestNumber}</td>
                  <td className="p-3">{r.customerName}</td>
                  <td className="p-3 max-w-56">{r.pickup.address}, {r.pickup.areaName}</td>
                  <td className="p-3 whitespace-nowrap">{dt(r.pickup.preferredDate)}<br /><span className="text-xs text-gray-500">{r.pickup.preferredSlot}</span></td>
                  <td className="p-3">{r.items.map((i) => i.categoryName).join(", ")}</td>
                  <td className="p-3 whitespace-nowrap">{r.items.reduce((s, i) => s + i.estimatedWeight, 0)} kg</td>
                  <td className="p-3"><StatusBadge status={r.status} /></td>
                  <td className="p-3"><Link href={`/operator/requests/${r._id}`} className="text-blue-600">Open</Link></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-3 mt-4">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="border px-3 py-1 rounded disabled:opacity-40">Prev</button>
        <span>Page {page} / {pages}</span>
        <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="border px-3 py-1 rounded disabled:opacity-40">Next</button>
      </div>
    </div>
  );
}