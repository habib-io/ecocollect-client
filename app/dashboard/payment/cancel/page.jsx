"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";

function Result() {
  const sp = useSearchParams();
  const requestId = sp.get("request");
  const done = useRef(false);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    if (!requestId || done.current) return;
    done.current = true;
    apiFetch("/api/payments/cancel", { method: "POST", body: JSON.stringify({ requestId }) })
      .then((d) => d.status === "PAID" && setPaid(true))
      .catch(() => {});
  }, [requestId]);

  return (
    <div className="max-w-md mx-auto bg-white border rounded-2xl p-8 text-center space-y-3">
      {paid ? (
        <h1 className="text-xl font-bold text-green-700">Payment was already completed</h1>
      ) : (
        <>
          <h1 className="text-xl font-bold text-orange-600">Payment cancelled</h1>
          <p className="text-gray-600">No money was taken. You can try again anytime.</p>
        </>
      )}
      <Link href={requestId ? `/dashboard/requests/${requestId}` : "/dashboard/requests"}
        className="inline-block bg-green-600 text-white px-4 py-2 rounded">
        {paid ? "View Request" : "Back to request and retry"}
      </Link>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<div className="h-40 bg-gray-200 animate-pulse rounded-xl" />}>
      <Result />
    </Suspense>
  );
}