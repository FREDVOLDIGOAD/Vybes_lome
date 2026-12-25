import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { prisma } from "@/backend/lib/prisma";
import { hashPassword, verifyPassword } from "@/backend/password";

const SESSION_COOKIE = "vybe_session";
const VISITOR_COOKIE = "vybe_visitor";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

type SessionUser = {
  id: string;
  email: string;
  displayName: string;
  role: "ADMIN" | "CREATOR";
  approvalStatus: "PENDING" | "APPROVED" | "REJECTED";
};

declare global {
  // eslint-disable-next-line no-var
  var vybeDevSecret: string | undefined;
}

function authSecret(): string {
  const configured = process.env.AUTH_SECRET;
  if (configured && Buffer.byteLength(configured) >= 32) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET must contain at least 32 bytes in production.");
  }
  globalThis.vybeDevSecret ??= randomBytes(48).toString("hex");
  return globalThis.vybeDevSecret;
}

function sign(value: string): string {
  return createHmac("sha256", authSecret()).update(value).digest("base64url");
}

function readCookie(request: Request, name: string): string | null {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;
  const entry = cookieHeader.split(";").map(part => part.trim()).find(part => part.startsWith(`${name}=`));
  if (!entry) return null;
  try {
    return decodeURIComponent(entry.slice(name.length + 1));
  } catch {
    return null;
  }
}

export function cookieHeader(name: string, value: string, maxAge: number): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export function clearSessionCookie(): string {
  return cookieHeader(SESSION_COOKIE, "", 0);
}

export function createSessionCookie(userId: string): string {
  const payload = `${userId}.${Date.now() + SESSION_SECONDS * 1000}`;
  return cookieHeader(SESSION_COOKIE, `${payload}.${sign(payload)}`, SESSION_SECONDS);
}

async function visitorToken(request: Request): Promise<{ token: string; cookie?: string }> {
  const existing = readCookie(request, VISITOR_COOKIE);
  if (existing && /^[A-Za-z0-9_-]{40,60}$/.test(existing)) return { token: existing };
  const token = randomBytes(32).toString("base64url");
  return { token, cookie: cookieHeader(VISITOR_COOKIE, token, 60 * 60 * 24 * 365) };
}

export async function getVisitorHash(request: Request): Promise<{ hash: string; cookie?: string }> {
  const visitor = await visitorToken(request);
  return { hash: sign(`visitor:${visitor.token}`), cookie: visitor.cookie };
}

export async function getSessionUser(request: Request): Promise<SessionUser | null> {
  const token = readCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const [id, expiry, signature, ...extra] = token.split(".");
  if (!id || !expiry || !signature || extra.length || !/^\d+$/.test(expiry) || Number(expiry) < Date.now()) return null;
  const payload = `${id}.${expiry}`;
  const expected = Buffer.from(sign(payload));
  const supplied = Buffer.from(signature);
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, displayName: true, role: true, approvalStatus: true }
  });
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return false;
  return request.headers.get("sec-fetch-site") !== "cross-site";
}

export function requestAddress(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return request.headers.get("x-real-ip")?.trim() || forwarded || "unknown";
}

export async function consumeAuthLimit(keys: string[], limit: number, windowMs: number): Promise<boolean> {
  const now = new Date();
  const cutoff = new Date(now.getTime() - windowMs);
  for (const value of keys) {
    const key = sign(`rate:${value}`);
    await prisma.authRateLimit.createMany({
      data: [{ key, attempts: 0, windowStartedAt: now }],
      skipDuplicates: true
    });
    await prisma.authRateLimit.updateMany({
      where: { key, windowStartedAt: { lt: cutoff } },
      data: { attempts: 0, windowStartedAt: now }
    });
    const updated = await prisma.authRateLimit.updateMany({
      where: { key, windowStartedAt: { gte: cutoff }, attempts: { lt: limit } },
      data: { attempts: { increment: 1 } }
    });
    if (!updated.count) return false;
  }
  if (Math.random() < 0.01) {
    await prisma.authRateLimit.deleteMany({ where: { windowStartedAt: { lt: new Date(now.getTime() - 86_400_000) } } });
  }
  return true;
}
