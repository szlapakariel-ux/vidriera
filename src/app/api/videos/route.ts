import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "No autorizado." }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const cursor = searchParams.get("cursor");
  const username = searchParams.get("username");
  const take = 8;

  const videos = await prisma.video.findMany({
    where: username ? { user: { username } } : undefined,
    take,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { username: true, displayName: true } },
      _count: { select: { likes: true, comments: true } },
      likes: { where: { userId: session.userId }, select: { id: true } },
    },
  });

  const items = videos.map((v) => ({
    id: v.id,
    title: v.title,
    description: v.description,
    videoUrl: v.videoUrl,
    thumbnailUrl: v.thumbnailUrl,
    createdAt: v.createdAt,
    user: v.user,
    likeCount: v._count.likes,
    commentCount: v._count.comments,
    likedByMe: v.likes.length > 0,
  }));

  const nextCursor = videos.length === take ? videos[videos.length - 1].id : null;

  return NextResponse.json({ items, nextCursor });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "No autorizado." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const description = typeof body?.description === "string" ? body.description.trim() : null;
  const cloudinaryId = typeof body?.cloudinaryId === "string" ? body.cloudinaryId : "";
  const videoUrl = typeof body?.videoUrl === "string" ? body.videoUrl : "";
  const thumbnailUrl = typeof body?.thumbnailUrl === "string" ? body.thumbnailUrl : null;
  const duration = typeof body?.duration === "number" ? body.duration : null;

  if (!title || !cloudinaryId || !videoUrl) {
    return NextResponse.json({ error: "Faltan datos del video." }, { status: 400 });
  }

  const video = await prisma.video.create({
    data: {
      userId: session.userId,
      title,
      description,
      cloudinaryId,
      videoUrl,
      thumbnailUrl,
      duration,
    },
  });

  return NextResponse.json({ ok: true, id: video.id });
}
