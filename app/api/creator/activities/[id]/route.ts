import { getSessionUser, isSameOrigin } from "@/backend/auth";
import { parseActivityInput, updateDatabaseActivity } from "@/backend/activities";
import { prisma } from "@/backend/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) return Response.json({ error: "Origine de requête refusée." }, { status: 403 });
  const user = await getSessionUser(request);
  if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });
  if (user.role !== "CREATOR" || user.approvalStatus !== "APPROVED") {
    return Response.json({ error: "Compte créateur non approuvé." }, { status: 403 });
  }

  try {
    const { id } = await params;
    const existing = await prisma.activity.findUnique({ where: { id }, select: { organizer: true } });
    if (!existing) return Response.json({ error: "Activité introuvable." }, { status: 404 });
    if (existing.organizer !== user.displayName) return Response.json({ error: "Cette activité ne vous appartient pas." }, { status: 403 });
    await prisma.activity.delete({ where: { id } });
    return Response.json({ success: true });
  } catch (error) {
    console.error("Could not delete creator activity:", error);
    return Response.json({ error: "Impossible de supprimer l’activité." }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) return Response.json({ error: "Origine de requête refusée." }, { status: 403 });
  const user = await getSessionUser(request);
  if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });
  if (user.role !== "CREATOR" || user.approvalStatus !== "APPROVED") {
    return Response.json({ error: "Compte créateur non approuvé." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Corps JSON invalide." }, { status: 400 });
  }

  if (body && typeof body === "object") {
    (body as Record<string, unknown>).organizer = user.displayName;
  }

  const parsed = parseActivityInput(body);
  if ("error" in parsed) return Response.json({ error: parsed.error }, { status: 400 });

  try {
    const { id } = await params;
    const existing = await prisma.activity.findUnique({ where: { id }, select: { organizer: true } });
    if (!existing) return Response.json({ error: "Activité introuvable." }, { status: 404 });
    if (existing.organizer !== user.displayName) return Response.json({ error: "Cette activité ne vous appartient pas." }, { status: 403 });
    await updateDatabaseActivity(id, parsed.input);
    return Response.json({ success: true });
  } catch (error) {
    console.error("ERREUR MODIFICATION ACTIVITÉ CRÉATEUR :", error);
    return Response.json({ error: "Impossible de modifier l’activité en base de données." }, { status: 500 });
  }
}