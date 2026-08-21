import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

function generateCode(): string {
  return randomBytes(5).toString("hex").toUpperCase();
}

export async function GET() {
  const session = await getSession();
  if (!session?.isAdmin) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const invites = await prisma.inviteCode.findMany({
    orderBy: { createdAt: "desc" },
    include: { usedBy: { select: { username: true, displayName: true } } },
  });

  return NextResponse.json({ items: invites });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.isAdmin) return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const note = typeof body?.note === "string" ? body.note.trim() || null : null;

  const invite = await prisma.inviteCode.create({
    data: { code: generateCode(), note, createdById: session.userId },
  });

  return NextResponse.json({ item: invite });
}
