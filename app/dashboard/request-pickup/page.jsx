import { Suspense } from "react";
import RequestForm from "@/components/customer/RequestForm";

export default function RequestPickupPage() {
  return (
    <Suspense fallback={<div className="h-64 bg-gray-200 animate-pulse rounded-xl" />}>
      <RequestForm />
    </Suspense>
  );
}