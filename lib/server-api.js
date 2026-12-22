const API = process.env.NEXT_PUBLIC_API_URL;

export async function getJSON(path) {
  try {
    const res = await fetch(`${API}${path}`, { cache: "no-store" });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}