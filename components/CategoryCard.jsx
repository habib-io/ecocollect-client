import Link from "next/link";

export default function CategoryCard({ c }) {
  return (
    <div className="bg-white border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col h-full">
      <img src={c.image} alt={c.name} className="h-44 w-full object-cover" />
      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-lg font-bold text-gray-900">{c.name}</h3>
        <p className="text-gray-600 text-sm mt-1 line-clamp-2 flex-1">{c.description}</p>
        <Link
          href={`/waste-categories?open=${c._id}`}
          className="mt-4 text-green-700 font-semibold hover:underline"
        >
          Learn More &rarr;
        </Link>
      </div>
    </div>
  );
}