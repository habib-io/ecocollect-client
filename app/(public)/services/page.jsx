import { Truck, Scale, Recycle } from "lucide-react";
import { getJSON } from "@/lib/server-api";
import PickupLink from "@/components/PickupLink";
import Reveal from "@/components/Reveal";

export const metadata = { title: "Our Services | EcoCollect" };

const included = [
  { icon: Truck, title: "Scheduled Pickup", text: "Pick a date and time slot that suits you." },
  { icon: Scale, title: "Weighed on Collection", text: "Fees are based on the actual weight recorded by the operator." },
  { icon: Recycle, title: "Recycling Report", text: "See how much of your waste was recycled." },
];

export default async function ServicesPage() {
  const data = await getJSON("/api/categories");
  const categories = Array.isArray(data) ? data : [];

  return (
    <>
      <section className="bg-green-50 py-14 text-center px-4">
        <h1 className="text-4xl font-bold">Our Services</h1>
        <p className="text-gray-600 mt-2 max-w-2xl mx-auto">
          Reliable doorstep collection for every type of recyclable and household waste.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <Reveal key={c._id} delay={i * 0.05} className="h-full">
              <div className="bg-white border rounded-2xl overflow-hidden shadow-sm h-full flex flex-col">
                <img src={c.image} alt={c.name} className="h-44 w-full object-cover" />
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="text-lg font-bold">{c.name} Collection</h3>
                  <p className="text-gray-600 text-sm mt-2 flex-1">{c.description}</p>
                  <p className="text-sm font-semibold text-green-700 mt-3">{c.pricePerKg} BDT per kg</p>
                  <PickupLink
                    category={c._id}
                    className="mt-4 text-center bg-green-600 text-white rounded-lg py-2 font-medium hover:bg-green-700"
                  >
                    Request Pickup
                  </PickupLink>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        {categories.length === 0 && (
          <p className="text-center text-gray-500">No services available right now.</p>
        )}
      </section>

      <section className="bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 grid gap-6 md:grid-cols-3">
          {included.map((x) => (
            <div key={x.title} className="bg-white border rounded-2xl p-6 text-center">
              <x.icon className="w-10 h-10 text-green-600 mx-auto" />
              <h3 className="font-bold mt-3">{x.title}</h3>
              <p className="text-sm text-gray-600 mt-1">{x.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}