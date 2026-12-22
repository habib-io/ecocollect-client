"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { SLOTS } from "@/lib/constants";
import { bdt, dt, dtTime } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";

const todayStr = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().split("T")[0];
};

export default function OperatorRequestDetails() {
  const { id } = useParams();
  const [r, setR] = useState(null);
  const [loading, setLoading] = useState(true);

  const [sched, setSched] = useState({ date: "", slot: "" });
  const [weights, setWeights] = useState({});
  const [notes, setNotes] = useState("");
  const [proof, setProof] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    apiFetch(`/api/requests/${id}`)
      .then((d) => {
        setR(d);
        setSched({
          date: d.schedule?.date ? d.schedule.date.split("T")[0] : d.pickup.preferredDate.split("T")[0],
          slot: d.schedule?.slot || d.pickup.preferredSlot,
        });
      })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function saveSchedule(e) {
    e.preventDefault();
    if (!sched.date || !sched.slot) return toast.error("Select date and time slot");
    setBusy(true);
    try {
      await apiFetch(`/api/operator/requests/${id}/schedule`, {
        method: "PATCH",
        body: JSON.stringify(sched),
      });
      toast.success("Pickup schedule confirmed");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function uploadProof(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
      return toast.error("Only JPG, PNG or WEBP allowed");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be under 5MB");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const { url } = await apiFetch("/api/upload", { method: "POST", body: fd });
      setProof(url);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function submitCollection(e) {
    e.preventDefault();
    for (const i of r.items) {
      if (!(Number(weights[i._id]) > 0)) return toast.error(`Enter actual weight for ${i.categoryName}`);
    }
    if (!confirm("Submit collection? Actual weights cannot be edited afterwards.")) return;
    setBusy(true);
    try {
      const res = await apiFetch(`/api/operator/requests/${id}/collect`, {
        method: "PATCH",
        body: JSON.stringify({
          items: r.items.map((i) => ({ itemId: i._id, actualWeight: Number(weights[i._id]) })),
          notes,
          proofImage: proof,
        }),
      });
      toast.success(`Collection recorded. Final fee: ${res.finalFee} BDT`);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="h-64 bg-gray-200 animate-pulse rounded-xl" />;
  if (!r) return <p>Request not found.</p>;

  const input = "border p-2 rounded bg-white";
  const collected = r.items.some((i) => i.actualWeight != null);

  return (
    <div className="space-y-5 max-w-5xl">
      <Link href="/operator/requests" className="text-blue-600">&larr; Back to my requests</Link>

      <div className="bg-white border rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{r.requestNumber}</h1>
          <p className="text-sm text-gray-500">Submitted {dtTime(r.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          <StatusBadge status={r.status} />
          <StatusBadge status={r.paymentStatus} />
        </div>
      </div>

      {/* Step 1: information */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="bg-white border rounded-xl p-5 text-sm space-y-1">
          <h2 className="font-bold mb-2">1. Request information</h2>
          <p><b>Customer:</b> {r.customerName}</p>
          <p><b>Phone:</b> {r.customerPhone || "-"}</p>
          <p><b>Address:</b> {r.pickup.address}</p>
          <p><b>Area:</b> {r.pickup.areaName}, {r.pickup.city}</p>
          <p><b>Preferred:</b> {dt(r.pickup.preferredDate)} | {r.pickup.preferredSlot}</p>
          <p><b>Instructions:</b> {r.pickup.instructions || "-"}</p>
        </div>

        <div className="bg-white border rounded-xl p-5 overflow-x-auto">
          <h2 className="font-bold mb-2">Selected categories</h2>
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-left">
              <tr><th className="p-2">Category</th><th className="p-2">Estimated</th><th className="p-2">Actual</th><th className="p-2">Price</th></tr>
            </thead>
            <tbody>
              {r.items.map((i) => (
                <tr key={i._id} className="border-t">
                  <td className="p-2">
                    {i.categoryName}
                    {i.description && <p className="text-xs text-gray-500">{i.description}</p>}
                    {i.image && <img src={i.image} alt="" className="mt-1 w-12 h-12 object-cover rounded" />}
                  </td>
                  <td className="p-2">{i.estimatedWeight} kg</td>
                  <td className="p-2">{i.actualWeight != null ? `${i.actualWeight} kg` : "-"}</td>
                  <td className="p-2">{i.unitPrice} BDT/kg</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Step 2: schedule */}
      {["APPROVED", "SCHEDULED"].includes(r.status) && (
        <form onSubmit={saveSchedule} className="bg-white border rounded-xl p-5 space-y-3">
          <h2 className="font-bold">2. Confirm pickup schedule</h2>
          <div className="flex flex-wrap gap-2">
            <input type="date" min={todayStr()} value={sched.date}
              onChange={(e) => setSched({ ...sched, date: e.target.value })} className={input} />
            <select value={sched.slot} onChange={(e) => setSched({ ...sched, slot: e.target.value })} className={input}>
              <option value="">Time slot</option>
              {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button disabled={busy} className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50">
              {r.status === "SCHEDULED" ? "Update Schedule" : "Confirm Schedule"}
            </button>
          </div>
          {r.schedule?.date && (
            <p className="text-sm text-gray-600">Current: {dt(r.schedule.date)} | {r.schedule.slot}</p>
          )}
        </form>
      )}

      {/* Step 3: collection */}
      {r.status === "SCHEDULED" && (
        <form onSubmit={submitCollection} className="bg-white border rounded-xl p-5 space-y-3">
          <h2 className="font-bold">3. Record waste collection</h2>
          {r.items.map((i) => (
            <div key={i._id} className="flex flex-wrap items-center gap-3">
              <span className="w-32 font-medium">{i.categoryName}</span>
              <input type="number" min="0.01" step="0.01" value={weights[i._id] || ""}
                onChange={(e) => setWeights({ ...weights, [i._id]: e.target.value })}
                placeholder="Actual weight (kg)" className={input} />
              <span className="text-xs text-gray-500">estimated {i.estimatedWeight} kg</span>
            </div>
          ))}
          <div>
            <label className="text-sm">Collection proof image (optional)</label><br />
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadProof} />
            {uploading && <p className="text-sm text-gray-500">Uploading...</p>}
            {proof && <img src={proof} alt="proof" className="mt-2 w-24 h-24 object-cover rounded" />}
          </div>
          <textarea rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)}
            placeholder="Collection notes (optional)" className={`${input} w-full`} />
          <button disabled={busy || uploading} className="bg-green-600 text-white px-5 py-2 rounded disabled:opacity-50">
            {busy ? "Submitting..." : "Submit Collection"}
          </button>
          <p className="text-xs text-gray-500">
            The final fee is calculated automatically from the actual weight and the saved price per kg.
          </p>
        </form>
      )}

      {/* After collection */}
      {collected && (
        <div className="bg-white border rounded-xl p-5 text-sm space-y-1">
          <h2 className="font-bold mb-2">Collection summary</h2>
          <p><b>Collected at:</b> {dtTime(r.collection?.collectedAt)}</p>
          <p><b>Notes:</b> {r.collection?.notes || "-"}</p>
          <p className="text-lg font-bold">Final fee: {bdt(r.finalFee)}</p>
          {r.collection?.proofImage && (
            <img src={r.collection.proofImage} alt="proof" className="w-40 h-40 object-cover rounded" />
          )}
        </div>
      )}

      <div className="bg-white border rounded-xl p-5">
        <h2 className="font-bold mb-3">Status timeline</h2>
        <ul>
          {r.timeline.map((t, i) => (
            <li key={i} className="relative pl-5 pb-4 border-l-2 border-green-300 last:border-transparent">
              <span className="absolute -left-[7px] top-1 w-3 h-3 rounded-full bg-green-600" />
              <StatusBadge status={t.status} />
              <p className="text-xs text-gray-500 mt-1">{dtTime(t.at)}</p>
              {t.note && <p className="text-sm">{t.note}</p>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}