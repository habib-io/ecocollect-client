const colors = {
  REQUESTED: "bg-yellow-100 text-yellow-800",
  APPROVED: "bg-blue-100 text-blue-800",
  REJECTED: "bg-red-100 text-red-800",
  SCHEDULED: "bg-indigo-100 text-indigo-800",
  COLLECTED: "bg-purple-100 text-purple-800",
  AWAITING_PAYMENT: "bg-orange-100 text-orange-800",
  PAID: "bg-green-100 text-green-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-gray-200 text-gray-700",
  UNPAID: "bg-gray-200 text-gray-700",
  PENDING: "bg-yellow-100 text-yellow-800",
  FAILED: "bg-red-100 text-red-800",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${colors[status] || "bg-gray-100 text-gray-700"}`}>
      {String(status || "").replaceAll("_", " ")}
    </span>
  );
}