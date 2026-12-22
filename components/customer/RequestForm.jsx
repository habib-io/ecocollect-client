"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { SLOTS } from "@/lib/constants";
import { bdt } from "@/lib/format";

const steps = ["Categories", "Quantity", "Pickup", "Review"];

const todayStr = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().split("T")[0];
};

export default function RequestForm() {
  const sp = useSearchParams();
  const [cats, setCats] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);

  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState({}); // { catId: { estimatedWeight, description, image } }
  const [pickup, setPickup] = useState({
    address: "", area: "", preferredDate: "", preferredSlot: "", instructions: "",
  });
  const [uploadingId, setUploadingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => {
    Promise.all([apiFetch("/api/categories"), apiFetch("/api/areas")])
      .then(([c, a]) => {
        setCats(c);
        setAreas(a);
        const pre = sp.get("category");
        if (pre && c.some((x) => x._id === pre)) {
          setSelected({ [pre]: { estimatedWeight: "", description: "", image: "" } });
        }
      })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const list = cats
    .filter((c) => selected[c._id])
    .map((c) => ({ cat: c, ...selected[c._id] }));
  const fee = list.reduce((s, i) => s + Number(i.estimatedWeight || 0) * i.cat.pricePerKg, 0);
  const area = areas.find((a) => a._id === pickup.area);

  function toggle(c) {
    setSelected((s) => {
      const n = { ...s };
      if (n[c._id]) delete n[c._id];
      else n[c._id] = { estimatedWeight: "", description: "", image: "" };
      return n;
    });
  }

  function setItem(id, patch) {
    setSelected((s) => ({ ...s, [id]: { ...s[id], ...patch } }));
  }

  async function uploadImage(id, file) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
      return toast.error("Only JPG, PNG or WEBP allowed");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be under 5MB");
    setUploadingId(id);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const { url } = await apiFetch("/api/upload", { method: "POST", body: fd });
      setItem(id, { image: url });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setUploadingId(null);
    }
  }

  function validate(s) {
    if (s === 1 && list.length === 0) return "Select at least one category";
    if (s === 2) {
      for (const i of list) {
        if (!(Number(i.estimatedWeight) >= 0.1))
          return `Enter estimated weight (min 0.1 kg) for ${i.cat.name}`;
      }
    }
    if (s === 3) {
      if (pickup.address.trim().length < 5) return "Enter your pickup address";
      if (!pickup.area) return "Select a service area";
      if (!pickup.preferredDate) return "Select a preferred date";
      if (pickup.preferredDate < todayStr()) return "Preferred date cannot be in the past";
      if (!pickup.preferredSlot) return "Select a time slot";
    }
    return null;
  }

  function next() {
    const err = validate(step);
    if (err) return toast.error(err);
    setStep(step + 1);
  }

  async function submit() {
    for (const s of [1, 2, 3]) {
      const err = validate(s);
      if (err) {
        setStep(s);
        return toast.error(err);
      }
    }
    setSubmitting(true);
    try {
      const body = {
        items: list.map((i) => ({
          category: i.cat._id,
          estimatedWeight: Number(i.estimatedWeight),
          description: i.description,
          image: i.image,
        })),
        pickup,
      };
      const res = await apiFetch("/api/requests", { method: "POST", body: JSON.stringify(body) });
      setDone(res);
      toast.success("Request submitted");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="h-64 bg-gray-200 animate-pulse rounded-xl" />;

  if (done) {
    return (
      <div className="max-w-xl mx-auto bg-white border rounded-2xl p-8 text-center">
        <h1 className="text-2xl font-bold text-green-700">Request submitted!</h1>
        <p className="mt-2 text-gray-600">Your request number is</p>
        <p className="text-3xl font-extrabold mt-1">{done.requestNumber}</p>
        <p className="mt-3 text-sm text-gray-600">
          Status: REQUESTED. An admin will review it and assign an operator.
        </p>
        <div className="mt-6 flex gap-2 justify-center">
          <Link href={`/dashboard/requests/${done._id}`} className="bg-green-600 text-white px-4 py-2 rounded">View Request</Link>
          <Link href="/dashboard" className="border px-4 py-2 rounded">Dashboard</Link>
        </div>
      </div>
    );
  }

  const input = "w-full border p-2 rounded bg-white";

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Request Waste Pickup</h1>

      {/* Stepper */}
      <div className="flex gap-2 mb-6">
        {steps.map((t, i) => (
          <div key={t} className={`flex-1 text-center text-sm py-2 rounded ${step === i + 1 ? "bg-green-600 text-white" : step > i + 1 ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600"}`}>
            {i + 1}. {t}
          </div>
        ))}
      </div>

      <div className="bg-white border rounded-2xl p-5 space-y-4">
        {/* Step 1 */}
        {step === 1 && (
          <>
            <h2 className="font-bold">Select waste categories</h2>
            {cats.length === 0 && <p className="text-gray-500">No active categories available.</p>}
            <div className="grid gap-3 sm:grid-cols-2">
              {cats.map((c) => (
                <button
                  type="button"
                  key={c._id}
                  onClick={() => toggle(c)}
                  className={`flex gap-3 items-center text-left border rounded-xl p-3 ${selected[c._id] ? "border-green-600 bg-green-50" : "hover:bg-gray-50"}`}
                >
                  <img src={c.image} alt={c.name} className="w-14 h-14 rounded object-cover" />
                  <div className="min-w-0">
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-sm text-gray-600">{c.pricePerKg} BDT/kg</p>
                  </div>
                  <span className="ml-auto text-green-700 font-bold">{selected[c._id] ? "✓" : ""}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <>
            <h2 className="font-bold">Estimated quantity</h2>
            <p className="text-sm text-gray-500">
              The estimate is only for initial pricing. The operator records the actual weight after collection.
            </p>
            {list.map((i) => (
              <div key={i.cat._id} className="border rounded-xl p-4 space-y-2">
                <p className="font-semibold">{i.cat.name} ({i.cat.pricePerKg} BDT/kg)</p>
                <input type="number" min="0.1" step="0.1" value={i.estimatedWeight}
                  onChange={(e) => setItem(i.cat._id, { estimatedWeight: e.target.value })}
                  placeholder="Estimated weight (kg)" className={input} />
                <input value={i.description} maxLength={300}
                  onChange={(e) => setItem(i.cat._id, { description: e.target.value })}
                  placeholder="Description (optional)" className={input} />
                <div>
                  <input type="file" accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => uploadImage(i.cat._id, e.target.files?.[0])} />
                  {uploadingId === i.cat._id && <p className="text-sm text-gray-500">Uploading...</p>}
                  {i.image && <img src={i.image} alt="waste" className="mt-2 w-20 h-20 object-cover rounded" />}
                </div>
              </div>
            ))}
          </>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <>
            <h2 className="font-bold">Pickup information</h2>
            <textarea rows={2} value={pickup.address}
              onChange={(e) => setPickup({ ...pickup, address: e.target.value })}
              placeholder="Pickup address" className={input} />
            <select value={pickup.area} onChange={(e) => setPickup({ ...pickup, area: e.target.value })} className={input}>
              <option value="">Select service area</option>
              {areas.map((a) => (
                <option key={a._id} value={a._id}>{a.name}, {a.city}</option>
              ))}
            </select>
            <div className="grid gap-3 sm:grid-cols-2">
              <input type="date" min={todayStr()} value={pickup.preferredDate}
                onChange={(e) => setPickup({ ...pickup, preferredDate: e.target.value })} className={input} />
              <select value={pickup.preferredSlot}
                onChange={(e) => setPickup({ ...pickup, preferredSlot: e.target.value })} className={input}>
                <option value="">Preferred time slot</option>
                {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <textarea rows={2} maxLength={300} value={pickup.instructions}
              onChange={(e) => setPickup({ ...pickup, instructions: e.target.value })}
              placeholder="Additional instructions (optional)" className={input} />
          </>
        )}

        {/* Step 4 */}
        {step === 4 && (
          <>
            <h2 className="font-bold">Review your request</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 text-left">
                  <tr><th className="p-2">Category</th><th className="p-2">Est. kg</th><th className="p-2">Unit price</th><th className="p-2">Fee</th></tr>
                </thead>
                <tbody>
                  {list.map((i) => (
                    <tr key={i.cat._id} className="border-t">
                      <td className="p-2">{i.cat.name}</td>
                      <td className="p-2">{i.estimatedWeight}</td>
                      <td className="p-2">{i.cat.pricePerKg} BDT</td>
                      <td className="p-2">{bdt(Number(i.estimatedWeight) * i.cat.pricePerKg)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-lg font-bold">Estimated fee: {bdt(fee)}</p>
            <div className="text-sm space-y-1 bg-gray-50 rounded-xl p-3">
              <p><b>Address:</b> {pickup.address}</p>
              <p><b>Area:</b> {area ? `${area.name}, ${area.city}` : "-"}</p>
              <p><b>Preferred:</b> {pickup.preferredDate} | {pickup.preferredSlot}</p>
              {pickup.instructions && <p><b>Instructions:</b> {pickup.instructions}</p>}
            </div>
            <p className="text-xs text-gray-500">The final fee is calculated from the actual collected weight.</p>
          </>
        )}

        <div className="flex justify-between pt-2">
          <button type="button" disabled={step === 1} onClick={() => setStep(step - 1)}
            className="border px-4 py-2 rounded disabled:opacity-40">Back</button>
          {step < 4 ? (
            <button type="button" onClick={next} className="bg-green-600 text-white px-5 py-2 rounded">Next</button>
          ) : (
            <button type="button" disabled={submitting} onClick={submit}
              className="bg-green-600 text-white px-5 py-2 rounded disabled:opacity-50">
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}