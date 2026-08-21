import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

const USERNAME_RE = /^[a-z0-9_]{3,20}$/i;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const displayName = typeof body?.displayName === "string" ? body.displayName.trim() : username;
  const password = typeof body?.password === "string" ? body.password : "";
  const inviteCode = typeof body?.inviteCode === "string" ? body.inviteCode.trim().toUpperCase() : "";

  if (!USERNAME_RE.test(username)) {
    return NextResponse.json(
      { error: "El usuario debe tener 3-20 caracteres (letras, números, _)." },
      { status: 400 }
    );
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "La contraseña debe tener al menos 8 caracteres." }, { status: 400 });
  }
  if (!inviteCode) {
    return NextResponse.json({ error: "Falta el código de invitación." }, { status: 400 });
  }

  const invite = await prisma.inviteCode.findUnique({ where: { code: inviteCode } });
  if (!invite) {
    return NextResponse.json({ error: "Código de invitación inválido." }, { status: 400 });
  }
  if (invite.usedById) {
    return NextResponse.json({ error: "Ese código de invitación ya fue usado." }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    return NextResponse.json({ error: "Ese nombre de usuario ya está en uso." }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: { username, displayName: displayName || username, passwordHash },
    });
    await tx.inviteCode.update({
      where: { id: invite.id },
      data: { usedById: created.id, usedAt: new Date() },
    });
    return created;
  });

  await createSession({ userId: user.id, username: user.username, isAdmin: user.isAdmin });

  return NextResponse.json({ ok: true, username: user.username });
}
