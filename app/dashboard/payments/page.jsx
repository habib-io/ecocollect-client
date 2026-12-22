"use client";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { bdt, dt, dtTime } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";

export default function PaymentsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [sel, setSel] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ search, status, page, limit: 8 });
      const d = await apiFetch(`/api/payments/my?${qs}`);
      setItems(d.items);
      setPages(d.pages);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Payment History</h1>

      <div className="flex flex-wrap gap-2 mb-4">
        <input value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }}
          placeholder="Request no. or transaction ID" className="border p-2 rounded bg-white" />
        <select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }} className="border p-2 rounded bg-white">
          <option value="">All status</option>
          <option value="PAID">PAID</option>
          <option value="PENDING">PENDING</option>
          <option value="FAILED">FAILED</option>
        </select>
      </div>

      <div className="bg-white border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">Request</th><th className="p-3">Transaction ID</th><th className="p-3">Amount</th>
              <th className="p-3">Method</th><th className="p-3">Date</th><th className="p-3">Status</th><th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(3)].map((_, i) => (
                <tr key={i}><td colSpan={7} className="p-3"><div className="h-8 bg-gray-200 animate-pulse rounded" /></td></tr>
              ))
            ) : items.length === 0 ? (
              <tr><td colSpan={7} className="p-6 text-center text-gray-500">No payments yet</td></tr>
            ) : (
              items.map((p) => (
                <tr key={p._id} className="border-t">
                  <td className="p-3">{p.requestNumber}</td>
                  <td className="p-3 max-w-40 truncate">{p.transactionId || "-"}</td>
                  <td className="p-3 whitespace-nowrap">{bdt(p.amount)}</td>
                  <td className="p-3 capitalize">{p.method}</td>
                  <td className="p-3 whitespace-nowrap">{dt(p.paidAt || p.createdAt)}</td>
                  <td className="p-3"><StatusBadge status={p.status} /></td>
                  <td className="p-3"><button onClick={() => setSel(p)} className="text-blue-600">View Details</button></td>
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

      {sel && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSel(null)}>
          <div className="bg-white rounded-xl p-5 w-full max-w-md space-y-2 text-sm" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold">Payment details</h2>
            <p><b>Request:</b> {sel.requestNumber}</p>
            <p><b>Transaction ID:</b> {sel.transactionId || "-"}</p>
            <p><b>Amount:</b> {bdt(sel.amount)} ({String(sel.currency).toUpperCase()})</p>
            <p><b>Method:</b> {sel.method}</p>
            <p><b>Paid at:</b> {dtTime(sel.paidAt)}</p>
            <p><b>Status:</b> <StatusBadge status={sel.status} /></p>
            <button onClick={() => setSel(null)} className="mt-3 border px-4 py-2 rounded w-full">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}