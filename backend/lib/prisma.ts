import { resolve } from "node:path";
import { config as loadEnv } from "dotenv";
import "server-only";
import { PrismaClient } from "@prisma/client";

if (process.env.NODE_ENV !== "production") {
  loadEnv({ path: resolve(process.cwd(), "backend", ".env") });
}

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
