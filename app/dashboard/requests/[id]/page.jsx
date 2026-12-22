"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { bdt, dt, dtTime } from "@/lib/format";
import { CANCELLABLE } from "@/lib/constants";
import StatusBadge from "@/components/StatusBadge";
import RecyclingSummary from "@/components/RecyclingSummary";

export default function RequestDetails() {
  const { id } = useParams();
  const [r, setR] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);

  const load = useCallback(() => {
    apiFetch(`/api/requests/${id}`)
      .then(setR)
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function cancel() {
    if (!confirm("Cancel this request?")) return;
    setCancelling(true);
    try {
      await apiFetch(`/api/requests/${id}/cancel`, { method: "PATCH" });
      toast.success("Request cancelled");
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setCancelling(false);
    }
  }

  async function payNow() {
    setPaying(true);
    try {
      const res = await apiFetch("/api/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ requestId: id }),
      });
      window.location.href = res.url; // go to Stripe
    } catch (e) {
      toast.error(e.message);
      setPaying(false);
      load();
    }
  }

  if (loading) return <div className="h-64 bg-gray-200 animate-pulse rounded-xl" />;
  if (!r) return <p>Request not found.</p>;

  return (
    <div className="space-y-5 max-w-5xl">
      <Link href="/dashboard/requests" className="text-blue-600">&larr; Back to requests</Link>

      <div className="bg-white border rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{r.requestNumber}</h1>
          <p className="text-sm text-gray-500">Submitted {dtTime(r.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={r.status} />
          <StatusBadge status={r.paymentStatus} />
          {CANCELLABLE.includes(r.status) && (
            <button onClick={cancel} disabled={cancelling} className="border border-red-500 text-red-600 px-3 py-1 rounded disabled:opacity-50">
              {cancelling ? "Cancelling..." : "Cancel Request"}
            </button>
          )}
        </div>
      </div>

      {r.status === "AWAITING_PAYMENT" && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-orange-900">Payment required</h2>
            <p className="text-sm text-orange-800">
              Final collection fee: <b>{bdt(r.finalFee)}</b>
              {r.paymentStatus === "FAILED" && " (last payment failed, you can try again)"}
            </p>
          </div>
          <button onClick={payNow} disabled={paying}
            className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold disabled:opacity-50">
            {paying ? "Redirecting to payment..." : `Pay Now (${bdt(r.finalFee)})`}
          </button>
        </div>
      )}

      {r.status === "REJECTED" && r.rejectionReason && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-800">
          <b>Rejected:</b> {r.rejectionReason}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white border rounded-xl p-5 overflow-x-auto">
            <h2 className="font-bold mb-3">Waste categories</h2>
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-left">
                <tr>
                  <th className="p-2">Category</th><th className="p-2">Estimated</th>
                  <th className="p-2">Actual</th><th className="p-2">Unit price</th>
                </tr>
              </thead>
              <tbody>
                {r.items.map((i) => (
                  <tr key={i._id} className="border-t">
                    <td className="p-2">{i.categoryName}</td>
                    <td className="p-2">{i.estimatedWeight} kg</td>
                    <td className="p-2">{i.actualWeight != null ? `${i.actualWeight} kg` : "-"}</td>
                    <td className="p-2">{i.unitPrice} BDT</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <RecyclingSummary items={r.items} />

          <div className="bg-white border rounded-xl p-5 text-sm space-y-1">
            <h2 className="font-bold mb-2">Pickup &amp; fees</h2>
            <p><b>Address:</b> {r.pickup.address}</p>
            <p><b>Area:</b> {r.pickup.areaName}, {r.pickup.city}</p>
            <p><b>Preferred:</b> {dt(r.pickup.preferredDate)} | {r.pickup.preferredSlot}</p>
            {r.pickup.instructions && <p><b>Instructions:</b> {r.pickup.instructions}</p>}
            <p><b>Scheduled pickup:</b> {r.schedule?.date ? `${dt(r.schedule.date)} | ${r.schedule.slot}` : "Not scheduled yet"}</p>
            <p><b>Estimated fee:</b> {bdt(r.estimatedFee)}</p>
            <p><b>Final fee:</b> {bdt(r.finalFee)}</p>
            <p><b>Collection notes:</b> {r.collection?.notes || "-"}</p>
            {r.collection?.proofImage && (
              <img src={r.collection.proofImage} alt="Collection proof" className="mt-2 w-40 h-40 object-cover rounded" />
            )}
          </div>
        </div>

        <div className="space-y-5">
          <div className="bg-white border rounded-xl p-5 text-sm">
            <h2 className="font-bold mb-2">Assigned operator</h2>
            {r.operator ? (
              <>
                <p>{r.operator.name}</p>
                <p className="text-gray-600">{r.operator.phone}</p>
                <p className="text-gray-600">{r.operator.email}</p>
              </>
            ) : (
              <p className="text-gray-500">Not assigned yet</p>
            )}
          </div>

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
      </div>
    </div>
  );
}