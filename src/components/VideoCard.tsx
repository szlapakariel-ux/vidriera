"use client";

import { useEffect, useRef, useState } from "react";
import { Heart, MessageCircle, Play } from "lucide-react";
import type { VideoItem } from "@/lib/types";
import CommentsModal from "./CommentsModal";

export default function VideoCard({ video }: { video: VideoItem }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [liked, setLiked] = useState(video.likedByMe);
  const [likeCount, setLikeCount] = useState(video.likeCount);
  const [commentCount, setCommentCount] = useState(video.commentCount);
  const [showComments, setShowComments] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    const vid = videoRef.current;
    if (!el || !vid) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
          vid.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
        } else {
          vid.pause();
          setPlaying(false);
        }
      },
      { threshold: [0, 0.6, 1] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function togglePlay() {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play();
      setPlaying(true);
    } else {
      vid.pause();
      setPlaying(false);
    }
  }

  async function toggleLike() {
    setLiked((prev) => !prev);
    setLikeCount((c) => c + (liked ? -1 : 1));
    const res = await fetch(`/api/videos/${video.id}/like`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setLiked(data.liked);
      setLikeCount(data.likeCount);
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative flex h-[calc(100dvh-56px)] w-full snap-start items-center justify-center bg-black sm:h-[calc(100dvh-24px)]"
    >
      <video
        ref={videoRef}
        src={video.videoUrl}
        poster={video.thumbnailUrl ?? undefined}
        loop
        playsInline
        muted={false}
        onClick={togglePlay}
        className="h-full w-full object-contain sm:max-w-md"
      />

      {!playing && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/20"
        >
          <div className="rounded-full bg-black/50 p-4">
            <Play size={28} fill="white" />
          </div>
        </button>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/80 to-transparent p-4 pb-6">
        <div className="pointer-events-auto max-w-[75%]">
          <p className="text-sm font-semibold">@{video.user.username}</p>
          <p className="mt-1 text-sm font-medium">{video.title}</p>
          {video.description && (
            <p className="mt-1 line-clamp-2 text-xs text-white/70">{video.description}</p>
          )}
        </div>

        <div className="pointer-events-auto flex flex-col items-center gap-4">
          <button onClick={toggleLike} className="flex flex-col items-center gap-1">
            <Heart size={26} className={liked ? "fill-pink-500 text-pink-500" : "text-white"} />
            <span className="text-xs">{likeCount}</span>
          </button>
          <button onClick={() => setShowComments(true)} className="flex flex-col items-center gap-1">
            <MessageCircle size={26} />
            <span className="text-xs">{commentCount}</span>
          </button>
        </div>
      </div>

      {showComments && (
        <CommentsModal
          videoId={video.id}
          onClose={() => setShowComments(false)}
          onCommentAdded={() => setCommentCount((c) => c + 1)}
        />
      )}
    </div>
  );
}
