export default function RecyclingSummary({ items }) {
  const done = items.filter((i) => i.processingStatus === "PROCESSED");
  if (done.length === 0) return null;

  const rec = done.reduce((s, i) => s + (i.recyclableWeight || 0), 0);
  const non = done.reduce((s, i) => s + (i.nonRecyclableWeight || 0), 0);
  const total = rec + non;
  const pct = total ? Math.round((rec / total) * 100) : 0;
  const f = (n) => Math.round(n * 100) / 100;

  return (
    <div className="bg-white border rounded-xl p-5 overflow-x-auto">
      <h2 className="font-bold mb-1">Recycling summary</h2>
      <p className="text-sm text-gray-600 mb-3">
        <b className="text-green-700">{f(rec)} kg</b> recycled ({pct}%) and{" "}
        <b>{f(non)} kg</b> non-recyclable out of {f(total)} kg processed.
      </p>
      <table className="w-full text-sm">
        <thead className="bg-gray-100 text-left">
          <tr>
            <th className="p-2">Category</th>
            <th className="p-2">Collected</th>
            <th className="p-2">Recyclable</th>
            <th className="p-2">Non-recyclable</th>
            <th className="p-2">Center</th>
            <th className="p-2">Notes</th>
          </tr>
        </thead>
        <tbody>
          {done.map((i) => (
            <tr key={i._id} className="border-t">
              <td className="p-2">{i.categoryName}</td>
              <td className="p-2">{i.actualWeight} kg</td>
              <td className="p-2 text-green-700">{i.recyclableWeight} kg</td>
              <td className="p-2">{i.nonRecyclableWeight} kg</td>
              <td className="p-2">{i.recyclingCenterName || "-"}</td>
              <td className="p-2">{i.processingNotes || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}