"use client";
import { Suspense, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { bdt } from "@/lib/format";

function Result() {
  const sp = useSearchParams();
  const sessionId = sp.get("session_id");
  const [res, setRes] = useState(null);
  const [error, setError] = useState("");

  const check = useCallback(async () => {
    setRes(null);
    try {
      const d = await apiFetch(`/api/payments/verify?session_id=${sessionId}`);
      setRes(d);
    } catch (e) {
      setError(e.message);
    }
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId) {
      setError("Missing payment session");
      return;
    }
    check();
  }, [sessionId, check]);

  const box = "max-w-md mx-auto bg-white border rounded-2xl p-8 text-center space-y-3";

  if (error) {
    return (
      <div className={box}>
        <h1 className="text-xl font-bold text-red-600">Could not verify payment</h1>
        <p className="text-gray-600">{error}</p>
        <Link href="/dashboard/requests" className="inline-block border px-4 py-2 rounded">My Requests</Link>
      </div>
    );
  }
  if (!res) {
    return (
      <div className={box}>
        <div className="mx-auto w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
        <p>Verifying your payment with Stripe...</p>
      </div>
    );
  }

  if (res.status === "PAID") {
    return (
      <div className={box}>
        <h1 className="text-2xl font-bold text-green-700">Payment successful!</h1>
        <p>Request <b>{res.requestNumber}</b></p>
        <p>Amount: {bdt(res.amount)}</p>
        <p className="text-xs text-gray-500 break-all">Transaction ID: {res.transactionId}</p>
        <div className="flex gap-2 justify-center pt-2">
          <Link href={`/dashboard/requests/${res.requestId}`} className="bg-green-600 text-white px-4 py-2 rounded">View Request</Link>
          <Link href="/dashboard/payments" className="border px-4 py-2 rounded">Payments</Link>
        </div>
      </div>
    );
  }

  if (res.status === "PENDING") {
    return (
      <div className={box}>
        <h1 className="text-xl font-bold text-orange-600">Payment is still processing</h1>
        <p className="text-gray-600">It is not confirmed by Stripe yet.</p>
        <button onClick={check} className="bg-green-600 text-white px-4 py-2 rounded">Check again</button>
      </div>
    );
  }

  return (
    <div className={box}>
      <h1 className="text-xl font-bold text-red-600">Payment not completed</h1>
      <p className="text-gray-600">
        {res.status === "MISMATCH" ? "Payment details could not be verified. Please contact support." : "Your payment did not go through."}
      </p>
      <Link href={`/dashboard/requests/${res.requestId}`} className="inline-block bg-green-600 text-white px-4 py-2 rounded">
        Back to request
      </Link>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="h-40 bg-gray-200 animate-pulse rounded-xl" />}>
      <Result />
    </Suspense>
  );
}