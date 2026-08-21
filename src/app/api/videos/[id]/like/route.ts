import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "No autorizado." }, { status: 401 });

  const videoId = params.id;
  const video = await prisma.video.findUnique({ where: { id: videoId }, select: { id: true } });
  if (!video) return NextResponse.json({ error: "Video no encontrado." }, { status: 404 });

  const existing = await prisma.like.findUnique({
    where: { videoId_userId: { videoId, userId: session.userId } },
  });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
  } else {
    await prisma.like.create({ data: { videoId, userId: session.userId } });
  }

  const likeCount = await prisma.like.count({ where: { videoId } });

  return NextResponse.json({ liked: !existing, likeCount });
}
