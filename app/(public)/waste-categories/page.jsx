import { Suspense } from "react";
import { getJSON } from "@/lib/server-api";
import CategoryExplorer from "@/components/CategoryExplorer";

export const metadata = { title: "Waste Categories | EcoCollect" };

export default async function WasteCategoriesPage() {
  const data = await getJSON("/api/categories");
  const categories = Array.isArray(data) ? data : [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold">Waste Categories</h1>
        <p className="text-gray-600 mt-2">
          Everything we collect, with the price per kg and examples of accepted waste.
        </p>
      </div>
      <Suspense fallback={<div className="h-64 bg-gray-100 animate-pulse rounded-2xl" />}>
        <CategoryExplorer categories={categories} />
      </Suspense>
    </div>
  );
}