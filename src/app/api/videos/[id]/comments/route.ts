import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "No autorizado." }, { status: 401 });

  const comments = await prisma.comment.findMany({
    where: { videoId: params.id },
    orderBy: { createdAt: "asc" },
    include: { user: { select: { username: true, displayName: true } } },
  });

  return NextResponse.json({ items: comments });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "No autorizado." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) return NextResponse.json({ error: "El comentario está vacío." }, { status: 400 });
  if (text.length > 500) return NextResponse.json({ error: "Comentario muy largo." }, { status: 400 });

  const video = await prisma.video.findUnique({ where: { id: params.id }, select: { id: true } });
  if (!video) return NextResponse.json({ error: "Video no encontrado." }, { status: 404 });

  const comment = await prisma.comment.create({
    data: { videoId: params.id, userId: session.userId, text },
    include: { user: { select: { username: true, displayName: true } } },
  });

  return NextResponse.json({ item: comment });
}
