import { getSessionUser, isSameOrigin } from "@/backend/auth";
import { parseActivityInput, toDatabaseActivity } from "@/backend/activities";
import { prisma } from "@/backend/lib/prisma";

export async function GET(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });
    if (user.role !== "CREATOR" || user.approvalStatus !== "APPROVED") {
      return Response.json({ error: "Un compte créateur approuvé est requis." }, { status: 403 });
    }
    const activities = await prisma.activity.findMany({
      where: { organizerId: user.id },
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { participations: true } } }
    });
    return Response.json(activities.map(activity => ({
      id: activity.id,
      title: activity.title,
      location: activity.location,
      startLabel: activity.startLabel,
      people: activity.people + activity._count.participations
    })), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not list creator activities:", error);
    return Response.json({ error: "Impossible de charger les activités." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Origine de requête refusée." }, { status: 403 });
  const user = await getSessionUser(request);
  if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });
  if (user.role !== "CREATOR" || user.approvalStatus !== "APPROVED") {
    return Response.json({ error: "Ton compte doit être approuvé avant de publier." }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Corps JSON invalide." }, { status: 400 });
  }
  const parsed = parseActivityInput(body);
  if ("error" in parsed) return Response.json({ error: parsed.error }, { status: 400 });
  try {
    const activity = await prisma.activity.create({
      data: {
        ...toDatabaseActivity(parsed.input),
        organizer: user.displayName,
        organizerId: user.id
      }
    });
    return Response.json({ id: activity.id }, { status: 201 });
  } catch (error) {
    console.error("Could not create creator activity:", error);
    return Response.json({ error: "Impossible d’enregistrer l’activité." }, { status: 500 });
  }
}
