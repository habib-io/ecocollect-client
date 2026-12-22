"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

export default function ProfilePage() {
  const { refetch } = useSession();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    apiFetch("/api/profile")
      .then(setForm)
      .catch((e) => toast.error(e.message));
  }, []);

  async function onImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
      return toast.error("Only JPG, PNG or WEBP allowed");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be under 5MB");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const { url } = await apiFetch("/api/upload", { method: "POST", body: fd });
      setForm((f) => ({ ...f, image: url }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function onSave(e) {
    e.preventDefault();
    if (!/^01\d{9}$/.test(form.phone)) return toast.error("Valid BD phone dao (01XXXXXXXXX)");
    setSaving(true);
    try {
      const res = await apiFetch("/api/profile", {
        method: "PUT",
        body: JSON.stringify({ name: form.name, phone: form.phone, image: form.image }),
      });
      setForm(res);
      toast.success("Profile updated");
      refetch?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!form) return <div className="h-64 bg-gray-200 animate-pulse rounded-xl max-w-lg" />;

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold mb-4">My Profile</h1>
      <form onSubmit={onSave} className="bg-white border rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-4">
          {form.image ? (
            <img src={form.image} alt="Profile" className="w-20 h-20 rounded-full object-cover" />
          ) : (
            <span className="w-20 h-20 rounded-full bg-green-600 text-white flex items-center justify-center text-3xl font-bold">
              {form.name?.[0]?.toUpperCase()}
            </span>
          )}
          <div>
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onImage} />
            {uploading && <p className="text-sm text-gray-500">Uploading...</p>}
          </div>
        </div>

        <label className="block text-sm">Full name
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border p-2 rounded mt-1" />
        </label>
        <label className="block text-sm">Email (cannot be changed)
          <input disabled value={form.email} className="w-full border p-2 rounded mt-1 bg-gray-100" />
        </label>
        <label className="block text-sm">Phone
          <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="01XXXXXXXXX" className="w-full border p-2 rounded mt-1" />
        </label>

        <button disabled={saving || uploading} className="bg-green-600 text-white px-5 py-2 rounded disabled:opacity-50">
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}