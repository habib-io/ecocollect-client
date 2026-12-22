import Link from "next/link";
import { Recycle, Mail, Phone, MapPin } from "lucide-react";
import { getJSON } from "@/lib/server-api";

const quick = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Register" },
];

export default async function Footer() {
  const data = await getJSON("/api/categories");
  const categories = Array.isArray(data) ? data.slice(0, 6) : [];

  const social = "w-9 h-9 rounded-full bg-green-800 hover:bg-green-600 flex items-center justify-center text-white text-sm font-bold";

  return (
    <footer className="bg-green-950 text-green-100">
      <div className="max-w-7xl mx-auto px-4 py-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-white">
            <Recycle className="w-7 h-7" /> EcoCollect
          </Link>
          <p className="mt-3 text-sm text-green-200">
            A smart waste collection and recycling platform that makes pickup easy, encourages
            recycling and keeps our cities clean.
          </p>
          <div className="flex gap-2 mt-4">
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className={social}>f</a>
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className={social}>
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" className={social}>in</a>
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            {quick.map((l) => (
              <li key={l.href}><Link href={l.href} className="hover:text-white">{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3">Waste Categories</h4>
          <ul className="space-y-2 text-sm">
            {categories.length === 0 && <li className="text-green-300">Coming soon</li>}
            {categories.map((c) => (
              <li key={c._id}>
                <Link href={`/waste-categories?open=${c._id}`} className="hover:text-white">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3">Contact</h4>
          <ul className="space-y-2 text-sm">
            <li className="flex gap-2"><Mail className="w-4 h-4 mt-0.5" /> support@ecocollect.com</li>
            <li className="flex gap-2"><Phone className="w-4 h-4 mt-0.5" /> +880 1700-000000</li>
            <li className="flex gap-2"><MapPin className="w-4 h-4 mt-0.5" /> Gazipur, Dhaka, Bangladesh</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-green-900">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap gap-3 justify-between text-sm text-green-300">
          <p>&copy; {new Date().getFullYear()} EcoCollect. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms and Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}