"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { bdt, dt, dtTime } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import RecyclingSummary from "@/components/RecyclingSummary";

const BEFORE_COLLECTION = ["REQUESTED", "APPROVED", "SCHEDULED"];

export default function AdminRequestDetails() {
  const { id } = useParams();
  const [r, setR] = useState(null);
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [opId, setOpId] = useState("");
  const [busy, setBusy] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");

  const load = useCallback(() => {
    apiFetch(`/api/requests/${id}`)
      .then(setR)
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    load();
    apiFetch("/api/operators/active").then(setOperators).catch(() => {});
  }, [load]);

  async function act(path, body, okMsg, method = "PATCH") {
    setBusy(true);
    try {
      await apiFetch(path, { method, body: body ? JSON.stringify(body) : undefined });
      toast.success(okMsg);
      setRejectOpen(false);
      setReason("");
      setOpId("");
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }

  const base = `/api/admin/requests/${id}`;

  if (loading) return <div className="h-64 bg-gray-200 animate-pulse rounded-xl" />;
  if (!r) return <p>Request not found.</p>;

  const canApprove = r.status === "REQUESTED";
  const canReassign = ["APPROVED", "SCHEDULED"].includes(r.status);
  const canReject = BEFORE_COLLECTION.includes(r.status);
  const otherOps = operators.filter((o) => o.id !== r.operatorId);

  return (
    <div className="space-y-5 max-w-6xl">
      <Link href="/admin/requests" className="text-blue-600">&larr; Back to requests</Link>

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

      {(canApprove || canReassign || canReject) && (
        <div className="bg-white border rounded-xl p-5 space-y-3">
          <h2 className="font-bold">Actions</h2>

          {(canApprove || canReassign) && (
            <div className="flex flex-wrap gap-2 items-center">
              <select value={opId} onChange={(e) => setOpId(e.target.value)} className="border p-2 rounded bg-white">
                <option value="">{canApprove ? "Select operator to assign" : "Select new operator"}</option>
                {(canApprove ? operators : otherOps).map((o) => (
                  <option key={o.id} value={o.id}>{o.name} ({o.phone || o.email})</option>
                ))}
              </select>
              {canApprove ? (
                <button disabled={busy || !opId}
                  onClick={() => act(`${base}/approve`, { operatorId: opId }, "Request approved")}
                  className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50">
                  Approve &amp; Assign
                </button>
              ) : (
                <button disabled={busy || !opId}
                  onClick={() => act(`${base}/reassign`, { operatorId: opId }, "Operator reassigned")}
                  className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50">
                  Reassign Operator
                </button>
              )}
            </div>
          )}
          {operators.length === 0 && (
            <p className="text-sm text-orange-600">No active operators. Create one from the Operators page first.</p>
          )}

          <div className="flex gap-2">
            {canReject && (
              <button disabled={busy} onClick={() => setRejectOpen(true)}
                className="border border-red-500 text-red-600 px-4 py-2 rounded disabled:opacity-50">
                Reject
              </button>
            )}
            {canReject && (
              <button disabled={busy}
                onClick={() => confirm("Cancel this request?") && act(`/api/requests/${id}/cancel`, null, "Request cancelled")}
                className="border px-4 py-2 rounded disabled:opacity-50">
                Cancel Request
              </button>
            )}
          </div>
        </div>
      )}

      {r.status === "REJECTED" && r.rejectionReason && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-800">
          <b>Rejection reason:</b> {r.rejectionReason}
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
                  <th className="p-2">Processing</th>
                </tr>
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
                    <td className="p-2">{i.unitPrice} BDT</td>
                    <td className="p-2"><StatusBadge status={i.processingStatus} /></td>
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
            <p><b>Confirmed schedule:</b> {r.schedule?.date ? `${dt(r.schedule.date)} | ${r.schedule.slot}` : "Not scheduled"}</p>
            <p><b>Estimated fee:</b> {bdt(r.estimatedFee)}</p>
            <p><b>Final fee:</b> {bdt(r.finalFee)}</p>
            <p><b>Collection notes:</b> {r.collection?.notes || "-"}</p>
          </div>
        </div>

        <div className="space-y-5">
          <div className="bg-white border rounded-xl p-5 text-sm space-y-1">
            <h2 className="font-bold mb-2">Customer</h2>
            <p>{r.customerName}</p>
            <p className="text-gray-600">{r.customerEmail}</p>
            <p className="text-gray-600">{r.customerPhone || "No phone"}</p>
          </div>

          <div className="bg-white border rounded-xl p-5 text-sm space-y-1">
            <h2 className="font-bold mb-2">Assigned operator</h2>
            {r.operator ? (
              <>
                <p>{r.operator.name}</p>
                <p className="text-gray-600">{r.operator.email}</p>
                <p className="text-gray-600">{r.operator.phone || "No phone"}</p>
              </>
            ) : (
              <p className="text-gray-500">Not assigned</p>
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

      {rejectOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-5 w-full max-w-md space-y-3">
            <h2 className="text-xl font-bold">Reject request</h2>
            <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)}
              placeholder="Reason for rejection (shown to customer)" className="w-full border p-2 rounded" />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setRejectOpen(false)} className="border px-4 py-2 rounded">Close</button>
              <button disabled={busy || reason.trim().length < 5}
                onClick={() => act(`${base}/reject`, { reason }, "Request rejected")}
                className="bg-red-600 text-white px-4 py-2 rounded disabled:opacity-50">
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}