"use client";
import { useState } from "react";
import Link from "next/link";
import { signUp, signIn } from "@/lib/auth-client";
import { toast } from "sonner";

export default function Register() {
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    const name = String(f.get("name") || "").trim();
    const email = String(f.get("email") || "").trim();
    const password = String(f.get("password") || "");
    const phone = String(f.get("phone") || "").trim();

    if (name.length < 2) return toast.error("Full name dao");
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error("Valid email dao");
    if (!/^01\d{9}$/.test(phone)) return toast.error("Valid BD phone dao (01XXXXXXXXX)");
    if (password.length < 6) return toast.error("Password kom pokkhe 6 character");

    setLoading(true);
    const { error } = await signUp.email({ name, email, password, phone });
    if (error) {
      setLoading(false);
      return toast.error(error.message || "Registration failed");
    }
    toast.success("Account created!");
    window.location.href = "/dashboard"; // full reload
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-900 px-4">
      <form onSubmit={onSubmit} className="w-full max-w-md space-y-3 p-6 border rounded-xl bg-white">
        <h1 className="text-2xl font-bold">Create account</h1>
        <input name="name" placeholder="Full name" className="w-full border p-2 rounded" />
        <input name="email" type="email" placeholder="Email" className="w-full border p-2 rounded" />
        <input name="phone" placeholder="01XXXXXXXXX" className="w-full border p-2 rounded" />
        <input name="password" type="password" placeholder="Password (min 6)" className="w-full border p-2 rounded" />
        <button disabled={loading} className="w-full bg-green-600 text-white p-2 rounded disabled:opacity-50">
          {loading ? "Please wait..." : "Register"}
        </button>
        <button
          type="button"
          onClick={() => signIn.social({ provider: "google", callbackURL: "/dashboard" })}
          className="w-full border p-2 rounded"
        >
          Continue with Google
        </button>
        <p className="text-sm text-center text-gray-600">
          Account ache? <Link href="/login" className="text-green-700 font-medium">Login</Link>
        </p>
        <p className="text-sm text-center">
          <Link href="/" className="text-gray-500">&larr; Back to website</Link>
        </p>
      </form>
    </div>
  );
}