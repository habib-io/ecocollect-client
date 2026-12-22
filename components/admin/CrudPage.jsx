"use client";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export default function CrudPage({ title, endpoint, fields, columns }) {
  const blank = { ...Object.fromEntries(fields.map((f) => [f.name, ""])), isActive: true };

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ search, status, page, limit: 8 });
      const data = await apiFetch(`${endpoint}/admin/all?${qs}`);
      setItems(data.items);
      setPages(data.pages);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [endpoint, search, status, page]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  function openCreate() {
    setEditId(null);
    setForm(blank);
    setOpen(true);
  }

  function openEdit(item) {
    setEditId(item._id);
    const f = { isActive: item.isActive };
    fields.forEach((x) => (f[x.name] = item[x.name] ?? ""));
    setForm(f);
    setOpen(true);
  }

  async function onSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch(editId ? `${endpoint}/${editId}` : endpoint, {
        method: editId ? "PUT" : "POST",
        body: JSON.stringify(form),
      });
      toast.success(editId ? "Updated" : "Created");
      setOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(item) {
    if (!confirm("Delete this item?")) return;
    try {
      const r = await apiFetch(`${endpoint}/${item._id}`, { method: "DELETE" });
      toast.success(r.message);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3 items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">{title}</h1>
        <button onClick={openCreate} className="bg-green-600 text-white px-4 py-2 rounded">
          + Add New
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <input
          value={search}
          onChange={(e) => { setPage(1); setSearch(e.target.value); }}
          placeholder="Search..."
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
              {columns.map((c) => (
                <th key={c.key} className="p-3">{c.label}</th>
              ))}
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(4)].map((_, i) => (
                <tr key={i}>
                  <td colSpan={columns.length + 2} className="p-3">
                    <div className="h-8 bg-gray-200 animate-pulse rounded" />
                  </td>
                </tr>
              ))
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 2} className="p-6 text-center text-gray-500">
                  Nothing found
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item._id} className="border-t">
                  {columns.map((c) => (
                    <td key={c.key} className="p-3">{item[c.key] || "-"}</td>
                  ))}
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs ${item.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {item.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-3 space-x-2">
                    <button onClick={() => openEdit(item)} className="text-blue-600">Edit</button>
                    <button onClick={() => onDelete(item)} className="text-red-600">Delete</button>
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
          <form onSubmit={onSave} className="bg-white rounded-xl p-5 w-full max-w-md space-y-3">
            <h2 className="text-xl font-bold">{editId ? "Edit" : "Add"} {title}</h2>
            {fields.map((f) => (
              <input
                key={f.name}
                required={f.required}
                value={form[f.name]}
                onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                placeholder={f.label}
                className="w-full border p-2 rounded"
              />
            ))}
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Active
            </label>
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setOpen(false)} className="border px-4 py-2 rounded">Cancel</button>
              <button disabled={saving} className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50">
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}