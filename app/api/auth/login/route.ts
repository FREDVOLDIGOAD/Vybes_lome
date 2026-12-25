import { consumeAuthLimit, createSessionCookie, isSameOrigin, requestAddress } from "@/backend/auth";
import { prisma } from "@/backend/lib/prisma";
import { hashPassword, verifyPassword } from "@/backend/password";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Origine de requête refusée." }, { status: 403 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Corps JSON invalide." }, { status: 400 });
  }
  if (!body || typeof body !== "object") return Response.json({ error: "Informations invalides." }, { status: 400 });
  const input = body as Record<string, unknown>;
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";
  if (!email || email.length > 254 || password.length > 128) {
    return Response.json({ error: "Adresse e-mail ou mot de passe invalide." }, { status: 400 });
  }
  if (!await consumeAuthLimit([`login-ip:${requestAddress(request)}`, `login-email:${email}`], 10, 15 * 60 * 1000)) {
    return Response.json({ error: "Trop de tentatives. Réessaie dans 15 minutes." }, { status: 429 });
  }
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    const valid = user ? await verifyPassword(password, user.passwordHash) : false;
    if (!user) await hashPassword(password);
    if (!user || !valid) return Response.json({ error: "Adresse e-mail ou mot de passe incorrect." }, { status: 401 });
    return Response.json(
      { id: user.id, displayName: user.displayName, role: user.role, approvalStatus: user.approvalStatus },
      { headers: { "Set-Cookie": createSessionCookie(user.id) } }
    );
  } catch (error) {
    console.error("Could not authenticate account:", error);
    return Response.json({ error: "Connexion indisponible pour le moment." }, { status: 500 });
  }
}
