import { parseActivityInput, toDatabaseActivity } from "@/backend/activities";
import { isSameOrigin } from "@/backend/auth";
import { requireAdmin } from "@/backend/authorization";
import { prisma } from "@/backend/lib/prisma";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Origine de requête refusée." }, { status: 403 });
  const admin = await requireAdmin(request);
  if (admin instanceof Response) return admin;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Corps de requête JSON invalide." }, { status: 400 });
  }
  const parsed = parseActivityInput(body);
  if ("error" in parsed) return Response.json({ error: parsed.error }, { status: 400 });

  try {
    const activity = await prisma.activity.create({ data: toDatabaseActivity(parsed.input) });
    return Response.json({ id: activity.id }, { status: 201 });
  } catch (error) {
    console.error("Could not create activity in PostgreSQL:", error);
    return Response.json({ error: "Impossible d’enregistrer l’activité." }, { status: 500 });
  }
}
