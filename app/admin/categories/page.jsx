"use client";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

const empty = {
  name: "",
  description: "",
  examples: "",
  pricePerKg: "",
  isActive: true,
  image: "",
};

export default function CategoriesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(empty);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ search, status, page, limit: 8 });
      const data = await apiFetch(`/api/categories/admin/all?${qs}`);
      setItems(data.items);
      setPages(data.pages);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    const t = setTimeout(load, 300); // search debounce
    return () => clearTimeout(t);
  }, [load]);

  function openCreate() {
    setEditId(null);
    setForm(empty);
    setOpen(true);
  }

  function openEdit(c) {
    setEditId(c._id);
    setForm({
      name: c.name,
      description: c.description,
      examples: (c.examples || []).join(", "),
      pricePerKg: c.pricePerKg,
      isActive: c.isActive,
      image: c.image,
    });
    setOpen(true);
  }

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
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function onSave(e) {
    e.preventDefault();
    if (!form.image) return toast.error("Please upload a category image");
    setSaving(true);
    try {
      const body = {
        name: form.name,
        description: form.description,
        examples: form.examples.split(",").map((s) => s.trim()).filter(Boolean),
        pricePerKg: Number(form.pricePerKg),
        isActive: form.isActive,
        image: form.image,
      };
      await apiFetch(editId ? `/api/categories/${editId}` : "/api/categories", {
        method: editId ? "PUT" : "POST",
        body: JSON.stringify(body),
      });
      toast.success(editId ? "Category updated" : "Category created");
      setOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(c) {
    if (!confirm(`Delete "${c.name}"?`)) return;
    try {
      const r = await apiFetch(`/api/categories/${c._id}`, { method: "DELETE" });
      toast.success(r.message);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3 items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Waste Categories</h1>
        <button onClick={openCreate} className="bg-green-600 text-white px-4 py-2 rounded">
          + Add Category
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <input
          value={search}
          onChange={(e) => { setPage(1); setSearch(e.target.value); }}
          placeholder="Search by name..."
          className="border p-2 rounded bg-white"
        />
        <select
          value={status}
          onChange={(e) => { setPage(1); setStatus(e.target.value); }}
          className="border p-2 rounded bg-white"
        >
          <option value="">All status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="bg-white border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">Image</th>
              <th className="p-3">Name</th>
              <th className="p-3">Price/kg</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(4)].map((_, i) => (
                <tr key={i}>
                  <td colSpan={5} className="p-3">
                    <div className="h-8 bg-gray-200 animate-pulse rounded" />
                  </td>
                </tr>
              ))
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-gray-500">
                  No categories found
                </td>
              </tr>
            ) : (
              items.map((c) => (
                <tr key={c._id} className="border-t">
                  <td className="p-3">
                    <img src={c.image} alt={c.name} className="w-12 h-12 object-cover rounded" />
                  </td>
                  <td className="p-3 font-medium">{c.name}</td>
                  <td className="p-3">{c.pricePerKg} BDT</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs ${c.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {c.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-3 space-x-2">
                    <button onClick={() => openEdit(c)} className="text-blue-600">Edit</button>
                    <button onClick={() => onDelete(c)} className="text-red-600">Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-3 mt-4">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="border px-3 py-1 rounded disabled:opacity-40">Prev</button>
        <span>Page {page} / {pages}</span>
        <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="border px-3 py-1 rounded disabled:opacity-40">Next</button>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={onSave} className="bg-white rounded-xl p-5 w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-3">
            <h2 className="text-xl font-bold">{editId ? "Edit" : "Add"} Category</h2>

            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Category name (e.g. Plastic)" className="w-full border p-2 rounded" />
            <textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" rows={3} className="w-full border p-2 rounded" />
            <input value={form.examples} onChange={(e) => setForm({ ...form, examples: e.target.value })} placeholder="Examples, comma separated (bottles, bags, cups)" className="w-full border p-2 rounded" />
            <input required type="number" min="0" step="0.01" value={form.pricePerKg} onChange={(e) => setForm({ ...form, pricePerKg: e.target.value })} placeholder="Price per kg (BDT)" className="w-full border p-2 rounded" />

            <div>
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onImage} />
              {uploading && <p className="text-sm text-gray-500">Uploading...</p>}
              {form.image && <img src={form.image} alt="preview" className="mt-2 w-24 h-24 object-cover rounded" />}
            </div>

            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Active
            </label>

            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setOpen(false)} className="border px-4 py-2 rounded">Cancel</button>
              <button disabled={saving || uploading} className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50">
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}