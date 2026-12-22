"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import PickupLink from "./PickupLink";

export default function CategoryExplorer({ categories }) {
  const [selected, setSelected] = useState(null);
  const sp = useSearchParams();

  useEffect(() => {
    const id = sp.get("open");
    if (!id) return;
    const c = categories.find((x) => x._id === id);
    if (c) setSelected(c);
  }, [sp, categories]);

  if (categories.length === 0) {
    return <p className="text-center text-gray-500 py-10">No active categories right now.</p>;
  }

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <div key={c._id} className="bg-white border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col">
            <img src={c.image} alt={c.name} className="h-48 w-full object-cover" />
            <div className="p-5 flex flex-col flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-xl font-bold">{c.name}</h3>
                <span className="text-sm font-semibold bg-green-100 text-green-800 px-2 py-1 rounded whitespace-nowrap">
                  {c.pricePerKg} BDT/kg
                </span>
              </div>
              <p className="text-gray-600 text-sm mt-2 line-clamp-2">{c.description}</p>
              {c.examples?.length > 0 && (
                <p className="text-sm mt-2">
                  <span className="font-semibold">Accepted: </span>
                  {c.examples.join(", ")}
                </p>
              )}
              <div className="mt-auto pt-4 flex gap-2">
                <button
                  onClick={() => setSelected(c)}
                  className="flex-1 border border-green-600 text-green-700 rounded-lg py-2 font-medium hover:bg-green-50"
                >
                  Details
                </button>
                <PickupLink
                  category={c._id}
                  className="flex-1 text-center bg-green-600 text-white rounded-lg py-2 font-medium hover:bg-green-700"
                >
                  Request Pickup
                </PickupLink>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <img src={selected.image} alt={selected.name} className="h-56 w-full object-cover rounded-t-2xl" />
            <div className="p-6">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-2xl font-bold">{selected.name}</h2>
                <span className="font-semibold bg-green-100 text-green-800 px-2 py-1 rounded">
                  {selected.pricePerKg} BDT/kg
                </span>
              </div>
              <p className="text-gray-600 mt-3">{selected.description}</p>
              {selected.examples?.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-semibold">Accepted waste</h4>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selected.examples.map((e) => (
                      <span key={e} className="text-sm bg-gray-100 px-3 py-1 rounded-full">{e}</span>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-6 flex gap-2">
                <button onClick={() => setSelected(null)} className="flex-1 border rounded-lg py-2">Close</button>
                <PickupLink
                  category={selected._id}
                  className="flex-1 text-center bg-green-600 text-white rounded-lg py-2 font-medium hover:bg-green-700"
                >
                  Request Pickup
                </PickupLink>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}