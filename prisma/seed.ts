import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";

const prisma = new PrismaClient();

function generateCode(): string {
  return randomBytes(5).toString("hex").toUpperCase();
}

async function main() {
  const existingAdmin = await prisma.user.findFirst({ where: { isAdmin: true } });
  if (existingAdmin) {
    console.log(`Ya existe un admin: ${existingAdmin.username}. No se creó nada nuevo.`);
    return;
  }

  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || randomBytes(6).toString("hex");
  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.user.create({
    data: {
      username,
      displayName: "Admin",
      passwordHash,
      isAdmin: true,
    },
  });

  const invite = await prisma.inviteCode.create({
    data: {
      code: generateCode(),
      note: "Primer código de invitación (seed)",
      createdById: admin.id,
    },
  });

  console.log("Usuario admin creado:");
  console.log(`  usuario:  ${username}`);
  console.log(`  password: ${password}`);
  console.log("Guardá esta contraseña, no se va a volver a mostrar.");
  console.log("");
  console.log("Código de invitación inicial para invitar al primer miembro:");
  console.log(`  ${invite.code}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
