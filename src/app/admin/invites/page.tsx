"use client";

import { useEffect, useState } from "react";
import { Copy, Plus, Check } from "lucide-react";

type Invite = {
  id: string;
  code: string;
  note: string | null;
  createdAt: string;
  usedBy: { username: string; displayName: string } | null;
};

export default function AdminInvitesPage() {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function load() {
    setLoading(true);
    fetch("/api/invites")
      .then((r) => r.json())
      .then((data) => setInvites(data.items ?? []))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function createInvite(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: note || undefined }),
      });
      if (res.ok) {
        setNote("");
        load();
      }
    } finally {
      setCreating(false);
    }
  }

  function copy(code: string, id: string) {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pb-24 pt-8">
      <h1 className="mb-1 text-xl font-semibold tracking-tight">Códigos de invitación</h1>
      <p className="mb-6 text-sm text-white/50">Generá códigos únicos para sumar gente de confianza.</p>

      <form onSubmit={createInvite} className="mb-8 flex gap-2">
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Nota (opcional, ej: 'para Juan')"
          className="flex-1 rounded-lg border border-border bg-surface2 px-3 py-2 text-sm outline-none focus:border-white/30"
        />
        <button
          type="submit"
          disabled={creating}
          className="flex items-center gap-1.5 rounded-lg bg-accent-gradient px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          <Plus size={15} /> Generar
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-white/40">Cargando...</p>
      ) : invites.length === 0 ? (
        <p className="text-sm text-white/40">Todavía no generaste códigos.</p>
      ) : (
        <div className="space-y-2">
          {invites.map((inv) => (
            <div
              key={inv.id}
              className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3"
            >
              <div>
                <p className="font-mono text-sm tracking-wider">{inv.code}</p>
                <p className="mt-0.5 text-xs text-white/40">
                  {inv.usedBy
                    ? `Usado por @${inv.usedBy.username}`
                    : inv.note
                    ? inv.note
                    : "Sin usar"}
                </p>
              </div>
              {!inv.usedBy && (
                <button
                  onClick={() => copy(inv.code, inv.id)}
                  className="rounded-md border border-border p-2 text-white/60 hover:bg-surface2"
                >
                  {copiedId === inv.id ? <Check size={14} /> : <Copy size={14} />}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
