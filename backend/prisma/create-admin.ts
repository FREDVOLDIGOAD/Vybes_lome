import { resolve } from "node:path";
import { config as loadEnv } from "dotenv";
import { hashPassword } from "../password";

async function main() {
  loadEnv({ path: resolve(process.cwd(), "backend", ".env") });
  const email = process.env.VYBE_ADMIN_EMAIL?.trim().toLowerCase();
  const displayName = process.env.VYBE_ADMIN_NAME?.trim();
  const password = process.env.VYBE_ADMIN_PASSWORD;
  if (!email || !displayName || !password) {
    throw new Error("Set VYBE_ADMIN_EMAIL, VYBE_ADMIN_NAME and VYBE_ADMIN_PASSWORD before running db:create-admin.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 16 || password.length > 128) {
    throw new Error("Use a valid email and an admin password between 16 and 128 characters.");
  }
  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient();
  try {
    await prisma.user.upsert({
      where: { email },
      create: {
        email,
        displayName,
        passwordHash: await hashPassword(password),
        role: "ADMIN",
        approvalStatus: "APPROVED",
        approvedAt: new Date()
      },
      update: {
        displayName,
        passwordHash: await hashPassword(password),
        role: "ADMIN",
        approvalStatus: "APPROVED",
        approvedAt: new Date()
      }
    });
    console.log(`Admin account ready: ${email}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(error => {
  console.error("Could not create admin account:", error);
  process.exitCode = 1;
});
