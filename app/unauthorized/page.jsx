import Link from "next/link";

export default function Unauthorized() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-white text-gray-900">
      <h1 className="text-3xl font-bold">Unauthorized</h1>
      <p>Please log in to continue.</p>
      <Link href="/login" className="text-green-700 underline">Login</Link>
    </div>
  );
}