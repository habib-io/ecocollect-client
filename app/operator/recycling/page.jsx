"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";
import RecyclingSummary from "@/components/RecyclingSummary";

function ItemForm({ requestId, item, centers, onSaved }) {
  const [rec, setRec] = useState("");
  const [non, setNon] = useState("");
  const [center, setCenter] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const actual = item.actualWeight;
  const input = "border p-2 rounded bg-white w-full";

  // Auto-fill the non-recyclable weight so the total always matches
  function onRec(v) {
    setRec(v);
    const n = Number(v);
    if (v !== "" && !isNaN(n) && n >= 0 && n <= actual) {
      setNon((Math.round((actual - n) * 100) / 100).toString());
    }
  }

  async function save(e) {
    e.preventDefault();
    const r = Number(rec);
    const n = Number(non);
    if (rec === "" || non === "" || isNaN(r) || isNaN(n) || r < 0 || n < 0) {
      return toast.error("Enter valid recyclable and non-recyclable weights");
    }
    if (Math.abs(r + n - actual) > 0.001) {
      return toast.error(`Recyclable + non-recyclable must equal ${actual} kg`);
    }
    setBusy(true);
    try {
      await apiFetch(`/api/operator/requests/${requestId}/recycling/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          recyclableWeight: r,
          nonRecyclableWeight: n,
          recyclingCenter: center,
          processingNotes: notes,
        }),
      });
      toast.success(`${item.categoryName} recycling saved`);
      onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="border rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">{item.categoryName}</p>
        <span className="text-sm bg-gray-100 px-2 py-1 rounded">Collected: {actual} kg</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input type="number" min="0" step="0.01" value={rec} onChange={(e) => onRec(e.target.value)}
          placeholder="Recyclable weight (kg)" className={input} />
        <input type="number" min="0" step="0.01" value={non} onChange={(e) => setNon(e.target.value)}
          placeholder="Non-recyclable weight (kg)" className={input} />
      </div>
      <select value={center} onChange={(e) => setCenter(e.target.value)} className={input}>
        <option value="">Recycling center (optional)</option>
        {centers.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
      </select>
      <textarea rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)}
        placeholder="Processing notes (optional)" className={input} />
      <button disabled={busy} className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50">
        {busy ? "Saving..." : "Save recycling"}
      </button>
    </form>
  );
}

export default function OperatorRecycling() {
  const [tab, setTab] = useState("PAID");
  const [items, setItems] = useState([]);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [completing, setCompleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ status: tab, search, page, limit: 5 });
      const d = await apiFetch(`/api/operator/requests/recycling?${qs}`);
      setItems(d.items);
      setPages(d.pages);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [tab, search, page]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    apiFetch("/api/recycling-centers").then(setCenters).catch(() => {});
  }, []);

  async function complete(r) {
    if (!confirm(`Mark ${r.requestNumber} as completed?`)) return;
    setCompleting(r._id);
    try {
      await apiFetch(`/api/operator/requests/${r._id}/complete`, { method: "PATCH" });
      toast.success("Request completed");
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setCompleting(null);
    }
  }

  return (
    <div className="space-y-4 max-w-4xl">
      <h1 className="text-2xl font-bold">Waste Sorting and Recycling</h1>

      <div className="flex flex-wrap gap-2 items-center">
        <button onClick={() => { setPage(1); setTab("PAID"); }}
          className={`px-4 py-2 rounded ${tab === "PAID" ? "bg-green-600 text-white" : "border bg-white"}`}>
          To process (paid)
        </button>
        <button onClick={() => { setPage(1); setTab("COMPLETED"); }}
          className={`px-4 py-2 rounded ${tab === "COMPLETED" ? "bg-green-600 text-white" : "border bg-white"}`}>
          Completed
        </button>
        <input value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }}
          placeholder="Request no. or customer..." className="border p-2 rounded bg-white" />
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => <div key={i} className="h-40 bg-gray-200 animate-pulse rounded-xl" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border rounded-xl p-8 text-center text-gray-500">
          {tab === "PAID" ? "No paid requests waiting for recycling." : "No completed requests yet."}
        </div>
      ) : (
        items.map((r) => {
          const allDone = r.items.every((i) => i.processingStatus === "PROCESSED");
          return (
            <div key={r._id} className="bg-white border rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-lg">{r.requestNumber}</p>
                  <p className="text-sm text-gray-500">Customer: {r.customerName}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={r.status} />
                  <Link href={`/operator/requests/${r._id}`} className="text-blue-600 text-sm">Details</Link>
                </div>
              </div>

              {r.status === "PAID" &&
                r.items
                  .filter((i) => i.processingStatus === "PENDING")
                  .map((i) => (
                    <ItemForm key={i._id} requestId={r._id} item={i} centers={centers} onSaved={load} />
                  ))}

              <RecyclingSummary items={r.items} />

              {r.status === "PAID" && (
                <div className="flex items-center gap-3">
                  <button onClick={() => complete(r)} disabled={!allDone || completing === r._id}
                    className="bg-green-700 text-white px-5 py-2 rounded disabled:opacity-40">
                    {completing === r._id ? "Completing..." : "Mark as Completed"}
                  </button>
                  {!allDone && (
                    <span className="text-sm text-gray-500">Process every category first.</span>
                  )}
                </div>
              )}
            </div>
          );
        })
      )}

      <div className="flex items-center gap-3">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="border px-3 py-1 rounded disabled:opacity-40">Prev</button>
        <span>Page {page} / {pages}</span>
        <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="border px-3 py-1 rounded disabled:opacity-40">Next</button>
      </div>
    </div>
  );
}