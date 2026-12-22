import Link from "next/link";
import {
  Leaf, Truck, ShieldCheck, Wallet, ClipboardList, UserCheck,
  CalendarCheck, CreditCard, Recycle, MapPin, Clock, BadgeCheck,
} from "lucide-react";
import { getJSON } from "@/lib/server-api";
import Reveal from "@/components/Reveal";
import PickupLink from "@/components/PickupLink";
import CategoryCard from "@/components/CategoryCard";

const why = [
  { icon: Truck, title: "Doorstep Pickup", text: "Request a pickup from home or business and our operator comes to you." },
  { icon: Wallet, title: "Fair, Transparent Pricing", text: "You pay by the actual weight collected, using the per kg price shown upfront." },
  { icon: Recycle, title: "Real Recycling", text: "Every collection is sorted and recorded as recyclable or non-recyclable." },
  { icon: ShieldCheck, title: "Secure Payments", text: "Payments are verified on our server through Stripe before they are marked paid." },
];

const steps = [
  { icon: ClipboardList, title: "Submit a request", text: "Choose waste categories, estimated weight and pickup time." },
  { icon: BadgeCheck, title: "Admin approves", text: "The request is reviewed and an operator is assigned." },
  { icon: Truck, title: "Operator collects", text: "The operator confirms the schedule and collects the waste." },
  { icon: CreditCard, title: "Pay the fee", text: "Pay the final fee based on the actual collected weight." },
  { icon: Recycle, title: "Sorted and recycled", text: "Waste is sorted and the recycling summary is shared with you." },
];

const tips = [
  { title: "Sort at the source", text: "Keep plastic, paper, glass and metal separate so more of it can be recycled." },
  { title: "Rinse and dry", text: "Clean containers are far more likely to be accepted by recyclers." },
  { title: "Reduce and reuse first", text: "The best waste is the waste never created. Reuse bags, jars and bottles." },
];

const faqs = [
  { q: "Who can request a pickup?", a: "Any registered customer, whether a household or a business." },
  { q: "How is the fee calculated?", a: "The final fee is the actual weight of each category multiplied by its price per kg." },
  { q: "Can I cancel a request?", a: "Yes, before the collection starts. After collection begins it cannot be cancelled directly." },
  { q: "How do I pay?", a: "After collection, the final fee appears in your dashboard and you pay securely online." },
];

export default async function Home() {
  const cats = await getJSON("/api/categories");
  const areas = await getJSON("/api/areas");
  const categories = Array.isArray(cats) ? cats.slice(0, 8) : [];
  const areaList = Array.isArray(areas) ? areas : [];

  return (
    <>
      {/* 1. Hero */}
      <section
        className="relative text-white"
        style={{
          backgroundColor: "#166534",
          backgroundImage:
            "linear-gradient(rgba(20,83,45,.88), rgba(22,101,52,.75)), url('/hero.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-32">
          <Reveal className="max-w-2xl">
            <span className="inline-flex items-center gap-2 bg-white/15 px-3 py-1 rounded-full text-sm">
              <Leaf className="w-4 h-4" /> Smart waste collection and recycling
            </span>
            <h1 className="mt-4 text-4xl md:text-6xl font-extrabold leading-tight">
              Turn your waste into a cleaner tomorrow
            </h1>
            <p className="mt-4 text-lg text-green-50">
              Request a pickup, track your collection and see exactly how much of your waste gets
              recycled. EcoCollect makes responsible waste disposal simple.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <PickupLink className="px-6 py-3 rounded-lg bg-white text-green-800 font-semibold hover:bg-green-50">
                Request Waste Pickup
              </PickupLink>
              <Link href="/services" className="px-6 py-3 rounded-lg border border-white font-semibold hover:bg-white/10">
                Explore Services
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. Dynamic categories */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <Reveal>
          <h2 className="text-3xl font-bold text-center">Waste We Collect</h2>
          <p className="text-gray-600 text-center mt-2">Active waste categories available for pickup</p>
        </Reveal>
        {categories.length === 0 ? (
          <p className="text-center text-gray-500 mt-8">No categories available right now.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mt-8">
            {categories.map((c, i) => (
              <Reveal key={c._id} delay={i * 0.05} className="h-full">
                <CategoryCard c={c} />
              </Reveal>
            ))}
          </div>
        )}
        <div className="text-center mt-8">
          <Link href="/waste-categories" className="text-green-700 font-semibold hover:underline">
            View all categories &rarr;
          </Link>
        </div>
      </section>

      {/* 3. Why choose us */}
      <section className="bg-green-50 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <Reveal>
            <h2 className="text-3xl font-bold text-center">Why Choose Us?</h2>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mt-8">
            {why.map((w, i) => (
              <Reveal key={w.title} delay={i * 0.08} className="h-full">
                <div className="bg-white rounded-2xl p-6 border h-full">
                  <w.icon className="w-10 h-10 text-green-600" />
                  <h3 className="font-bold mt-4">{w.title}</h3>
                  <p className="text-sm text-gray-600 mt-2">{w.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. How it works */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <Reveal>
          <h2 className="text-3xl font-bold text-center">How It Works</h2>
          <p className="text-gray-600 text-center mt-2">From request to recycling in five simple steps</p>
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5 mt-10">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08} className="h-full">
              <div className="text-center h-full">
                <div className="mx-auto w-16 h-16 rounded-full bg-green-100 text-green-700 flex items-center justify-center relative">
                  <s.icon className="w-8 h-8" />
                  <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-green-600 text-white text-xs flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-bold mt-4">{s.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 5. Recycling awareness */}
      <section className="bg-green-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <Reveal>
            <h2 className="text-3xl font-bold text-center">Recycling Awareness</h2>
            <p className="text-green-100 text-center mt-2 max-w-2xl mx-auto">
              Recycling keeps useful materials in use and reduces the waste that ends up in landfills
              and waterways. Small habits at home make a big difference.
            </p>
          </Reveal>
          <div className="grid gap-6 md:grid-cols-3 mt-8">
            {tips.map((t, i) => (
              <Reveal key={t.title} delay={i * 0.1} className="h-full">
                <div className="bg-green-800 rounded-2xl p-6 h-full">
                  <Leaf className="w-8 h-8 text-green-300" />
                  <h3 className="font-bold mt-3">{t.title}</h3>
                  <p className="text-sm text-green-100 mt-2">{t.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Service areas (dynamic) */}
      {areaList.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <Reveal>
            <h2 className="text-3xl font-bold text-center">Our Service Areas</h2>
            <p className="text-gray-600 text-center mt-2">We currently collect from these areas</p>
          </Reveal>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            {areaList.map((a) => (
              <span key={a._id} className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-green-50 border border-green-200 text-green-800">
                <MapPin className="w-4 h-4" /> {a.name}, {a.city}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* 7. FAQ */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-3xl mx-auto px-4">
          <Reveal>
            <h2 className="text-3xl font-bold text-center">Frequently Asked Questions</h2>
          </Reveal>
          <div className="mt-8 space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="bg-white border rounded-xl p-4 group">
                <summary className="font-semibold cursor-pointer">{f.q}</summary>
                <p className="text-gray-600 mt-2 text-sm">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 py-16 text-center">
        <Reveal>
          <Clock className="w-10 h-10 text-green-600 mx-auto" />
          <h2 className="text-3xl font-bold mt-3">Ready for your first pickup?</h2>
          <p className="text-gray-600 mt-2">It takes only a few minutes to submit a request.</p>
          <PickupLink className="inline-block mt-6 px-8 py-3 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700">
            Request Waste Pickup
          </PickupLink>
        </Reveal>
      </section>
    </>
  );
}