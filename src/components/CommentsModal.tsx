"use client";

import { useEffect, useState } from "react";
import { X, Send } from "lucide-react";
import type { CommentItem } from "@/lib/types";

export default function CommentsModal({
  videoId,
  onClose,
  onCommentAdded,
}: {
  videoId: string;
  onClose: () => void;
  onCommentAdded: () => void;
}) {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/videos/${videoId}/comments`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setComments(data.items ?? []);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [videoId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch(`/api/videos/${videoId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setComments((prev) => [...prev, data.item]);
        setText("");
        onCommentAdded();
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center" onClick={onClose}>
      <div
        className="flex max-h-[75dvh] w-full max-w-md flex-col rounded-t-2xl border border-border bg-surface sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-sm font-medium">Comentarios</h2>
          <button onClick={onClose} className="text-white/60 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {loading && <p className="text-sm text-white/40">Cargando...</p>}
          {!loading && comments.length === 0 && (
            <p className="text-sm text-white/40">Sé el primero en comentar.</p>
          )}
          {comments.map((c) => (
            <div key={c.id} className="flex gap-2">
              <div className="mt-0.5 h-7 w-7 shrink-0 rounded-full bg-accent-gradient text-center text-xs leading-7">
                {c.user.displayName.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <p className="text-sm">
                  <span className="font-medium">{c.user.displayName}</span>{" "}
                  <span className="text-white/80">{c.text}</span>
                </p>
                <p className="text-[11px] text-white/40">@{c.user.username}</p>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={submit} className="flex items-center gap-2 border-t border-border p-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Escribí tu feedback..."
            className="flex-1 rounded-full border border-border bg-surface2 px-4 py-2 text-sm outline-none focus:border-white/30"
            maxLength={500}
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-gradient disabled:opacity-50"
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
