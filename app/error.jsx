"use client";

export default function ErrorPage({ reset }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-white text-gray-900">
      <h1 className="text-5xl font-bold">500</h1>
      <p>Something went wrong</p>
      <button onClick={() => reset()} className="bg-green-600 text-white px-4 py-2 rounded">Try again</button>
    </div>
  );
}