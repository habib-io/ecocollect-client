import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-white text-gray-900">
      <h1 className="text-5xl font-bold">404</h1>
      <p>Page not found</p>
      <Link href="/" className="text-green-700 underline">Back to home</Link>
    </div>
  );
}