import Link from "next/link";

export default function AccessDenied() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-white text-gray-900">
      <h1 className="text-3xl font-bold">Access Denied</h1>
      <p>You do not have permission to view this page.</p>
      <Link href="/" className="text-green-700 underline">Back to home</Link>
    </div>
  );
}