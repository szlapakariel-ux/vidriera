"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Film } from "lucide-react";
import VideoCard from "./VideoCard";
import type { VideoItem } from "@/lib/types";

export default function FeedClient({ username }: { username?: string }) {
  const [items, setItems] = useState<VideoItem[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [done, setDone] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  const loadMore = useCallback(
    async (reset = false) => {
      if (loadingRef.current) return;
      if (!reset && done) return;
      loadingRef.current = true;
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (!reset && cursor) params.set("cursor", cursor);
        if (username) params.set("username", username);
        const res = await fetch(`/api/videos?${params.toString()}`);
        const data = await res.json();
        setItems((prev) => (reset ? data.items : [...prev, ...data.items]));
        setCursor(data.nextCursor);
        setDone(!data.nextCursor);
      } finally {
        setLoading(false);
        loadingRef.current = false;
      }
    },
    [cursor, done, username]
  );

  useEffect(() => {
    setItems([]);
    setCursor(null);
    setDone(false);
    loadMore(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) loadMore();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  if (!loading && items.length === 0) {
    return (
      <div className="flex h-[calc(100dvh-56px)] flex-col items-center justify-center gap-3 text-white/40">
        <Film size={36} />
        <p className="text-sm">Todavía no hay videos por acá.</p>
      </div>
    );
  }

  return (
    <div className="h-[calc(100dvh-56px)] snap-y snap-mandatory overflow-y-scroll sm:h-[calc(100dvh-24px)]">
      {items.map((video) => (
        <VideoCard key={video.id} video={video} />
      ))}
      <div ref={sentinelRef} className="flex h-16 items-center justify-center">
        {loading && <Loader2 className="animate-spin text-white/40" size={20} />}
      </div>
    </div>
  );
}
