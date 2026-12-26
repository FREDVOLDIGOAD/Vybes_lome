import { getSessionUser } from "@/backend/auth";
import { parseActivityInput, toDatabaseActivity } from "@/backend/activities";
import { isSameOrigin } from "@/backend/auth";
import { prisma } from "@/backend/lib/prisma";

export async function GET(request: Request) {
  const user = await getSessionUser(request);
  if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });
  if (user.role !== "CREATOR" || user.approvalStatus !== "APPROVED") {
    return Response.json({ error: "Compte créateur non approuvé." }, { status: 403 });
  }
  try {
    const activities = await prisma.activity.findMany({
      where: { organizer: user.displayName },
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, location: true, startLabel: true, people: true }
    });
    return Response.json(activities, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load creator activities:", error);
    return Response.json({ error: "Impossible de charger tes activités." }, { status: 500 });
  }
}

export async function POST(request: Request) {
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

  // Force l'organisateur à l'utilisateur connecté
  if (body && typeof body === "object") {
    (body as Record<string, unknown>).organizer = user.displayName;
  }

  const parsed = parseActivityInput(body);
  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const activity = await prisma.activity.create({ data: toDatabaseActivity(parsed.input) });
    return Response.json({ id: activity.id }, { status: 201 });
  } catch (error) {
    console.error("ERREUR CRÉATION ACTIVITÉ PRISMA :", error);
    return Response.json({
      error: "Impossible d’enregistrer l’activité en base de données.",
      details: error instanceof Error ? error.message : "Erreur inconnue"
    }, { status: 500 });
  }
}
