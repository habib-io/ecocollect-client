"use client";
import { useState } from "react";
import Link from "next/link";
import { authClient, signIn } from "@/lib/auth-client";
import { toast } from "sonner";

const home = {
  admin: "/admin/dashboard",
  operator: "/operator/dashboard",
  customer: "/dashboard",
};

export default function Login() {
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    const email = String(f.get("email") || "").trim();
    const password = String(f.get("password") || "");
    if (!email || !password) return toast.error("Email ar password dao");

    setLoading(true);
    const { error } = await signIn.email({ email, password });
    if (error) {
      setLoading(false);
      return toast.error(error.message || "Login failed");
    }

    // Read the fresh session to find the role
    const { data: session } = await authClient.getSession();
    const role = session?.user?.role;
    toast.success("Logged in");

    // Full reload so the whole app picks up the new session
    window.location.href = home[role] || "/dashboard";
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-900 px-4">
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-3 p-6 border rounded-xl bg-white">
        <h1 className="text-2xl font-bold">Login</h1>
        <input name="email" type="email" placeholder="Email" className="w-full border p-2 rounded" />
        <input name="password" type="password" placeholder="Password" className="w-full border p-2 rounded" />
        <button disabled={loading} className="w-full bg-green-600 text-white p-2 rounded disabled:opacity-50">
          {loading ? "Please wait..." : "Login"}
        </button>
        <button
          type="button"
          onClick={() => signIn.social({ provider: "google", callbackURL: "/dashboard" })}
          className="w-full border p-2 rounded"
        >
          Continue with Google
        </button>
        <p className="text-sm text-center text-gray-600">
          Account nai? <Link href="/register" className="text-green-700 font-medium">Register</Link>
        </p>
        <p className="text-sm text-center">
          <Link href="/" className="text-gray-500">&larr; Back to website</Link>
        </p>
      </form>
    </div>
  );
}