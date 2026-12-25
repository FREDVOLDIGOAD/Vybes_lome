import { getSessionUser } from "@/backend/auth";

export async function requireAdmin(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });
  if (user.role !== "ADMIN") return Response.json({ error: "Accès réservé à l’administration." }, { status: 403 });
  return user;
}
