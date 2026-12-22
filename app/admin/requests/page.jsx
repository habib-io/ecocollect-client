"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { bdt, dt } from "@/lib/format";
import { STATUSES } from "@/lib/constants";
import StatusBadge from "@/components/StatusBadge";

export default function AdminRequests() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ search, status, paymentStatus, sort, page, limit: 10 });
      const d = await apiFetch(`/api/admin/requests?${qs}`);
      setItems(d.items);
      setPages(d.pages);
      setTotal(d.total);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [search, status, paymentStatus, sort, page]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const reset = (fn) => (e) => { setPage(1); fn(e.target.value); };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Collection Requests <span className="text-gray-500 text-base">({total})</span></h1>

      <div className="flex flex-wrap gap-2 mb-4">
        <input value={search} onChange={reset(setSearch)} placeholder="Request no. or customer name..."
          className="border p-2 rounded bg-white w-64 max-w-full" />
        <select value={status} onChange={reset(setStatus)} className="border p-2 rounded bg-white">
          <option value="">All status</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
        </select>
        <select value={paymentStatus} onChange={reset(setPaymentStatus)} className="border p-2 rounded bg-white">
          <option value="">All payments</option>
          {["UNPAID", "PENDING", "PAID", "FAILED"].map((s) => <option key={s} value={s}>{s}</option>)}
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
              <th className="p-3">Request</th><th className="p-3">Customer</th><th className="p-3">Categories</th>
              <th className="p-3">Area</th><th className="p-3">Fee</th><th className="p-3">Status</th>
              <th className="p-3">Payment</th><th className="p-3">Operator</th><th className="p-3">Date</th><th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i}><td colSpan={10} className="p-3"><div className="h-8 bg-gray-200 animate-pulse rounded" /></td></tr>
              ))
            ) : items.length === 0 ? (
              <tr><td colSpan={10} className="p-6 text-center text-gray-500">No requests found</td></tr>
            ) : (
              items.map((r) => (
                <tr key={r._id} className="border-t">
                  <td className="p-3 font-medium whitespace-nowrap">{r.requestNumber}</td>
                  <td className="p-3">{r.customerName}</td>
                  <td className="p-3">{r.items.map((i) => i.categoryName).join(", ")}</td>
                  <td className="p-3 whitespace-nowrap">{r.pickup?.areaName}</td>
                  <td className="p-3 whitespace-nowrap">{bdt(r.finalFee ?? r.estimatedFee)}</td>
                  <td className="p-3"><StatusBadge status={r.status} /></td>
                  <td className="p-3"><StatusBadge status={r.paymentStatus} /></td>
                  <td className="p-3 whitespace-nowrap">{r.operatorName || "-"}</td>
                  <td className="p-3 whitespace-nowrap">{dt(r.createdAt)}</td>
                  <td className="p-3"><Link href={`/admin/requests/${r._id}`} className="text-blue-600">View</Link></td>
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