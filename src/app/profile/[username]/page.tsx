import { notFound } from "next/navigation";
import Image from "next/image";
import { Heart, MessageCircle, Play } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function ProfilePage({ params }: { params: { username: string } }) {
  const session = await getSession();
  const user = await prisma.user.findUnique({
    where: { username: params.username },
    include: {
      _count: { select: { videos: true } },
      videos: {
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { likes: true, comments: true } } },
      },
    },
  });

  if (!user) notFound();

  const isOwnProfile = session?.username === user.username;

  return (
    <div className="mx-auto max-w-2xl px-4 pb-24 pt-8">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-gradient text-xl font-semibold">
          {user.displayName.slice(0, 1).toUpperCase()}
        </div>
        <div className="flex-1">
          <h1 className="text-lg font-semibold">{user.displayName}</h1>
          <p className="text-sm text-white/50">@{user.username}</p>
        </div>
        {isOwnProfile && <LogoutButton />}
      </div>

      {user.bio && <p className="mt-4 text-sm text-white/70">{user.bio}</p>}

      <div className="mt-4 flex gap-4 border-t border-border pt-4 text-sm text-white/60">
        <span>
          <strong className="text-white">{user._count.videos}</strong> videos
        </span>
        {user.isAdmin && <span className="text-white/40">Admin</span>}
      </div>

      {user.videos.length === 0 ? (
        <p className="mt-10 text-center text-sm text-white/40">Todavía no subió videos.</p>
      ) : (
        <div className="mt-6 grid grid-cols-3 gap-1">
          {user.videos.map((v) => (
            <div key={v.id} className="group relative aspect-[9/16] overflow-hidden rounded-md bg-surface2">
              {v.thumbnailUrl ? (
                <Image src={v.thumbnailUrl} alt={v.title} fill className="object-cover" unoptimized />
              ) : (
                <div className="flex h-full items-center justify-center text-white/20">
                  <Play size={20} />
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-black/50 px-1.5 py-1 text-[11px]">
                <span className="flex items-center gap-0.5">
                  <Heart size={11} /> {v._count.likes}
                </span>
                <span className="flex items-center gap-0.5">
                  <MessageCircle size={11} /> {v._count.comments}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
