"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";

const links = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/areas", label: "Areas" },
  { href: "/admin/recycling-centers", label: "Recycling Centers" },
  { href: "/admin/operators", label: "Operators" },
  { href: "/admin/requests", label: "Requests" },
];

export default function AdminLayout({ children }) {
  const { data, isPending } = useSession();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!data?.user) router.replace("/login");
    else if (data.user.role !== "admin") router.replace("/");
  }, [data, isPending, router]);

  if (isPending || data?.user?.role !== "admin") {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="min-h-screen flex bg-gray-50 text-gray-900">
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-60 bg-green-800 text-white p-4 transition-transform ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <h2 className="text-xl font-bold mb-6">EcoCollect Admin</h2>
        <nav className="space-y-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`block px-3 py-2 rounded ${
                path.startsWith(l.href) ? "bg-green-600" : "hover:bg-green-700"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <button
          onClick={() => signOut({ fetchOptions: { onSuccess: () => router.push("/login") } })}
          className="mt-8 w-full text-left px-3 py-2 rounded hover:bg-green-700"
        >
          Logout
        </button>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="md:hidden bg-white border-b p-3">
          <button onClick={() => setOpen(!open)} className="border px-3 py-1 rounded">
            Menu
          </button>
        </header>
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}