import Link from "next/link";
import { Recycle, Truck, Leaf, Gift } from "lucide-react";

const points = [
  { icon: Truck, text: "Schedule waste pickups from your home" },
  { icon: Leaf, text: "Track how much you recycle" },
  { icon: Gift, text: "Turn better habits into a cleaner city" },
];

function Logo({ light = false }) {
  return (
    <Link href="/" className="inline-flex items-center gap-3">
      <span className="flex size-11 items-center justify-center rounded-xl bg-[#0f6b4f] ring-1 ring-[#d9b45b]/60">
        <Recycle className="size-6 text-[#f1d58a]" aria-hidden="true" />
      </span>
      <span className={`text-2xl font-bold ${light ? "text-white" : "text-[#0b2b20]"}`}>
        EcoCollect
      </span>
    </Link>
  );
}

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen bg-[#f5f8f6] lg:grid-cols-2">
      {/* Desktop: left brand panel */}
      <aside className="hidden flex-col justify-between bg-gradient-to-br from-[#0b3d2e] to-[#0f6b4f] p-12 lg:flex">
        <Logo light />

        <div className="max-w-md">
          <h2 className="text-4xl font-bold leading-tight text-white!">{title}</h2>
          <p className="mt-4 text-lg text-emerald-50/85">{subtitle}</p>

          <ul className="mt-10 space-y-5">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-4 text-emerald-50">
                <span className="flex size-10 items-center justify-center rounded-lg bg-white/10">
                  <Icon className="size-5 text-[#f1d58a]" aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-emerald-100/70">Smart waste collection and recycling</p>
      </aside>

      {/* Right side: your existing login/register form */}
      <div className="flex flex-col items-center justify-center px-4 py-10">
        <div className="mb-6 text-center lg:hidden">
          <Logo />
          <p className="mt-3 text-sm text-slate-600">{title}</p>
        </div>
        <div className="w-full *:min-h-0! *:bg-transparent!">{children}</div>
      </div>
    </div>
  );
}