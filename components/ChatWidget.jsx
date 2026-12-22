"use client";
import { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(e) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    const next = [...msgs, { role: "user", text: text.trim() }];
    setMsgs(next);
    setText("");
    setError("");
    setBusy(true);
    try {
      const d = await apiFetch("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ messages: next.slice(-10).map((m) => ({ ...m, text: m.text.slice(0, 2000) })) }),
      });
      setMsgs([...next, { role: "model", text: d.reply }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 text-gray-900">
      {open && (
        <div className="mb-3 w-80 max-w-[90vw] h-96 bg-white border rounded-2xl shadow-xl flex flex-col">
          <p className="bg-green-700 text-white font-bold p-3 rounded-t-2xl">EcoCollect Assistant</p>
          <div className="flex-1 overflow-y-auto p-3 space-y-2 text-sm">
            {msgs.length === 0 && <p className="text-gray-500">Ask about recycling or pickup requests.</p>}
            {msgs.map((m, i) => (
              <p key={i} className={`p-2 rounded-lg whitespace-pre-wrap ${m.role === "user" ? "bg-green-100 ml-8" : "bg-gray-100 mr-8"}`}>
                {m.text}
              </p>
            ))}
            {busy && <p className="text-gray-500 animate-pulse">Typing...</p>}
            {error && <p className="text-red-600">{error}</p>}
          </div>
          <form onSubmit={send} className="flex gap-2 p-2 border-t">
            <input value={text} maxLength={500} onChange={(e) => setText(e.target.value)}
              placeholder="Type a message" className="flex-1 min-w-0 border rounded p-2 text-sm" />
            <button disabled={busy} className="bg-green-600 text-white px-3 rounded disabled:opacity-50">Send</button>
          </form>
        </div>
      )}
      <button onClick={() => setOpen(!open)} aria-label="Chat"
        className="ml-auto flex w-14 h-14 rounded-full bg-green-600 text-white items-center justify-center shadow-lg">
        {open ? <X /> : <MessageCircle />}
      </button>
    </div>
  );
}