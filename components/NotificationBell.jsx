"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export default function NotificationBell() {
  const router = useRouter();
  const [data, setData] = useState({ items: [], unread: 0 });
  const [open, setOpen] = useState(false);

  const load = useCallback(() => {
    apiFetch("/api/notifications").then(setData).catch(() => {});
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [load]);

  async function mark(path) {
    try {
      await apiFetch(path, { method: "PATCH" });
      load();
    } catch (e) {
      toast.error(e.message);
    }
  }

  function openItem(n) {
    setOpen(false);
    mark(`/api/notifications/${n._id}/read`);
    if (n.link) router.push(n.link);
  }

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} aria-label="Notifications" className="relative p-2 border rounded-full bg-white">
        <Bell className="w-5 h-5" />
        {data.unread > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full px-1.5">{data.unread}</span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-72 max-h-96 overflow-y-auto bg-white border rounded-xl shadow-lg z-50">
          <div className="flex justify-between p-3 border-b text-sm">
            <b>Notifications</b>
            <button onClick={() => mark("/api/notifications/read-all")} className="text-blue-600">Mark all read</button>
          </div>
          {data.items.length === 0 && <p className="p-4 text-sm text-gray-500">No notifications</p>}
          {data.items.map((n) => (
            <button key={n._id} onClick={() => openItem(n)}
              className={`block w-full text-left p-3 border-b text-sm ${n.isRead ? "" : "bg-green-50"}`}>
              <b>{n.title}</b>
              <p className="text-gray-600">{n.message}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}