"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Recycle, Menu, X, ChevronDown } from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
];

export default function Navbar() {
  const { data, isPending } = useSession();
  const user = data?.user;
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [drop, setDrop] = useState(false);

  const role = user?.role;
  const dash =
    role === "admin" ? "/admin/dashboard" : role === "operator" ? "/operator/dashboard" : "/dashboard";
  const profile =
    role === "admin" ? "/admin/profile" : role === "operator" ? "/operator/profile" : "/dashboard/profile";

  const active = (href) => (href === "/" ? path === "/" : path.startsWith(href));

  async function logout() {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          setDrop(false);
          setMenu(false);
          router.push("/login");
        },
      },
    });
  }

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b text-gray-900">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-green-700">
          <Recycle className="w-7 h-7" /> EcoCollect
        </Link>

        {/* Desktop links */}
        <nav className="hidden md:flex items-center gap-6">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`font-medium hover:text-green-700 ${active(l.href) ? "text-green-700" : "text-gray-700"}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Desktop auth area */}
        <div className="hidden md:flex items-center gap-3">
          {isPending ? (
            <div className="w-24 h-9 bg-gray-200 animate-pulse rounded" />
          ) : user ? (
            <>
              <Link href={dash} className="font-medium text-gray-700 hover:text-green-700">
                Dashboard
              </Link>
              <div className="relative">
                <button
                  onClick={() => setDrop(!drop)}
                  className="flex items-center gap-2 border rounded-full pl-1 pr-3 py-1 hover:bg-gray-50"
                >
                  {user.image ? (
                    <img src={user.image} alt="" className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <span className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                      {user.name?.[0]?.toUpperCase() || "U"}
                    </span>
                  )}
                  <span className="text-sm font-medium max-w-28 truncate">{user.name}</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                {drop && (
                  <>
                    <div className="fixed inset-0" onClick={() => setDrop(false)} />
                    <div className="absolute right-0 mt-2 w-52 bg-white border rounded-xl shadow-lg p-2 z-10">
                      <div className="px-3 py-2 border-b mb-1">
                        <p className="font-semibold text-sm truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        <p className="text-xs text-green-700 capitalize">{role}</p>
                      </div>
                      <Link href={profile} onClick={() => setDrop(false)} className="block px-3 py-2 rounded hover:bg-gray-100 text-sm">
                        Profile
                      </Link>
                      <button onClick={logout} className="w-full text-left px-3 py-2 rounded hover:bg-gray-100 text-sm text-red-600">
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="px-4 py-2 rounded-lg border border-green-600 text-green-700 font-medium hover:bg-green-50">
                Login
              </Link>
              <Link href="/register" className="px-4 py-2 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700">
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden p-2" onClick={() => setMenu(!menu)} aria-label="Menu">
          {menu ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile menu */}
      {menu && (
        <div className="md:hidden border-t bg-white px-4 py-3 space-y-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMenu(false)}
              className={`block px-3 py-2 rounded ${active(l.href) ? "bg-green-50 text-green-700" : ""}`}
            >
              {l.label}
            </Link>
          ))}
          <div className="pt-2 border-t space-y-1">
            {user ? (
              <>
                <p className="px-3 text-sm text-gray-500 truncate">{user.name} ({role})</p>
                <Link href={dash} onClick={() => setMenu(false)} className="block px-3 py-2 rounded hover:bg-gray-100">Dashboard</Link>
                <Link href={profile} onClick={() => setMenu(false)} className="block px-3 py-2 rounded hover:bg-gray-100">Profile</Link>
                <button onClick={logout} className="w-full text-left px-3 py-2 rounded text-red-600 hover:bg-gray-100">Logout</button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link href="/login" onClick={() => setMenu(false)} className="flex-1 text-center px-4 py-2 rounded-lg border border-green-600 text-green-700">Login</Link>
                <Link href="/register" onClick={() => setMenu(false)} className="flex-1 text-center px-4 py-2 rounded-lg bg-green-600 text-white">Register</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}