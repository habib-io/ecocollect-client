"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

const blank = { name: "", email: "", phone: "", password: "", isActive: true };

export default function OperatorsPage() {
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
      const data = await apiFetch(`/api/operators/admin/all?${qs}`);
      setItems(data.items);
      setPages(data.pages);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  function openCreate() {
    setEditId(null);
    setForm(blank);
    setOpen(true);
  }

  function openEdit(o) {
    setEditId(o.id);
    setForm({ name: o.name, email: o.email, phone: o.phone, password: "", isActive: o.isActive });
    setOpen(true);
  }

  async function onSave(e) {
    e.preventDefault();
    if (!/^01\d{9}$/.test(form.phone)) return toast.error("Valid BD phone dao (01XXXXXXXXX)");
    setSaving(true);
    try {
      if (editId) {
        await apiFetch(`/api/operators/${editId}`, {
          method: "PUT",
          body: JSON.stringify({ name: form.name, phone: form.phone, isActive: form.isActive }),
        });
        toast.success("Operator updated");
      } else {
        const res = await fetch("/api/admin/operators", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.message || "Failed to create operator");
        toast.success("Operator created");
      }
      setOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(o) {
    try {
      await apiFetch(`/api/operators/${o.id}`, {
        method: "PUT",
        body: JSON.stringify({ name: o.name, phone: o.phone, isActive: !o.isActive }),
      });
      toast.success(o.isActive ? "Operator deactivated" : "Operator activated");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function onDelete(o) {
    if (!confirm(`Delete operator "${o.name}"?`)) return;
    try {
      const r = await apiFetch(`/api/operators/${o.id}`, { method: "DELETE" });
      toast.success(r.message);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3 items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Operators</h1>
        <button onClick={openCreate} className="bg-green-600 text-white px-4 py-2 rounded">
          + Add Operator
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <input
          value={search}
          onChange={(e) => { setPage(1); setSearch(e.target.value); }}
          placeholder="Search name or email..."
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
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Requests</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(4)].map((_, i) => (
                <tr key={i}>
                  <td colSpan={6} className="p-3">
                    <div className="h-8 bg-gray-200 animate-pulse rounded" />
                  </td>
                </tr>
              ))
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-500">No operators found</td>
              </tr>
            ) : (
              items.map((o) => (
                <tr key={o.id} className="border-t">
                  <td className="p-3 font-medium">{o.name}</td>
                  <td className="p-3">{o.email}</td>
                  <td className="p-3">{o.phone || "-"}</td>
                  <td className="p-3">{o.completedRequests}/{o.totalRequests} done</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs ${o.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {o.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-3 space-x-2 whitespace-nowrap">
                    <Link href={`/admin/operators/${o.id}`} className="text-gray-700 underline">View</Link>
                    <button onClick={() => openEdit(o)} className="text-blue-600">Edit</button>
                    <button onClick={() => toggleActive(o)} className="text-orange-600">
                      {o.isActive ? "Deactivate" : "Activate"}
                    </button>
                    <button onClick={() => onDelete(o)} className="text-red-600">Delete</button>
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
            <h2 className="text-xl font-bold">{editId ? "Edit" : "Add"} Operator</h2>

            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" className="w-full border p-2 rounded" />
            <input required type="email" disabled={!!editId} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="w-full border p-2 rounded disabled:bg-gray-100" />
            <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" className="w-full border p-2 rounded" />
            {!editId && (
              <input required minLength={6} type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Temporary password (min 6)" className="w-full border p-2 rounded" />
            )}
            {editId && (
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                Active
              </label>
            )}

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