"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import NotificationBell from "@/components/NotificationBell";

const home = { admin: "/admin/dashboard", operator: "/operator/dashboard", customer: "/dashboard" };

export default function DashboardShell({ brand, role, links, children }) {
  const { data, isPending } = useSession();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (isPending) return;
    const user = data?.user;
    if (!user) router.replace("/login");
    else if (user.role !== role) router.replace(home[user.role] || "/");
  }, [data, isPending, role, router]);

  if (isPending || data?.user?.role !== role) {
    return <div className="p-8">Loading...</div>;
  }

  const active = (l) => (l.exact ? path === l.href : path.startsWith(l.href));

  return (
    <div className="min-h-screen flex bg-gray-50 text-gray-900">
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-60 shrink-0 bg-green-800 text-white p-4 transition-transform ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <h2 className="text-xl font-bold mb-1">{brand}</h2>
        <p className="text-xs text-green-200 mb-6 truncate">{data.user.name}</p>
        <nav className="space-y-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`block px-3 py-2 rounded ${active(l) ? "bg-green-600" : "hover:bg-green-700"}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="mt-8 border-t border-green-700 pt-4 space-y-1">
          <Link href="/" className="block px-3 py-2 rounded hover:bg-green-700">Back to website</Link>
          <button
            onClick={() => signOut({ fetchOptions: { onSuccess: () => router.push("/login") } })}
            className="w-full text-left px-3 py-2 rounded hover:bg-green-700"
          >
            Logout
          </button>
        </div>
      </aside>

      {open && <div className="fixed inset-0 bg-black/40 z-30 md:hidden" onClick={() => setOpen(false)} />}

      <div className="flex-1 min-w-0">
        <header className="bg-white border-b p-3 flex items-center justify-between">
          <button onClick={() => setOpen(!open)} className="border px-3 py-1 rounded md:invisible">Menu</button>
          <NotificationBell />
        </header>
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}