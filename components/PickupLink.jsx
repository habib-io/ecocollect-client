"use client";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";

export default function PickupLink({ className = "", children = "Request Pickup", category }) {
  const { data } = useSession();
  const role = data?.user?.role;

  let href = "/login";
  if (role === "customer") {
    href = "/dashboard/request-pickup" + (category ? `?category=${category}` : "");
  } else if (role === "admin") {
    href = "/admin/dashboard";
  } else if (role === "operator") {
    href = "/operator/dashboard";
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}