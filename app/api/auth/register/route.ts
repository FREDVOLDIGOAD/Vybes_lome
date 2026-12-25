import { consumeAuthLimit, createSessionCookie, isSameOrigin, requestAddress } from "@/backend/auth";
import { prisma } from "@/backend/lib/prisma";
import { hashPassword } from "@/backend/password";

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
  const displayName = typeof input.displayName === "string" ? input.displayName.trim() : "";
  const password = typeof input.password === "string" ? input.password : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return Response.json({ error: "Adresse e-mail invalide." }, { status: 400 });
  }
  if (displayName.length < 2 || displayName.length > 60) {
    return Response.json({ error: "Le nom doit contenir entre 2 et 60 caractères." }, { status: 400 });
  }
  if (password.length < 12 || password.length > 128) {
    return Response.json({ error: "Le mot de passe doit contenir entre 12 et 128 caractères." }, { status: 400 });
  }
  if (!await consumeAuthLimit([`register-ip:${requestAddress(request)}`, `register-email:${email}`], 5, 60 * 60 * 1000)) {
    return Response.json({ error: "Trop de tentatives. Réessaie dans une heure." }, { status: 429 });
  }
  try {
    const user = await prisma.user.create({
      data: { email, displayName, passwordHash: await hashPassword(password) },
      select: { id: true }
    });
    return Response.json(
      { status: "PENDING", message: "Compte créé. Il doit être approuvé par l’administration avant publication." },
      { status: 201, headers: { "Set-Cookie": createSessionCookie(user.id) } }
    );
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return Response.json({ error: "Cette adresse e-mail est déjà utilisée." }, { status: 409 });
    }
    console.error("Could not register creator:", error);
    return Response.json({ error: "Impossible de créer le compte pour le moment." }, { status: 500 });
  }
}
