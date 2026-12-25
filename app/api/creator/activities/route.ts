import { parseActivityInput, toDatabaseActivity } from "@/backend/activities";
import { isSameOrigin } from "@/backend/auth";
import { prisma } from "@/backend/lib/prisma";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Origine de requête refusée." }, { status: 403 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Corps JSON invalide." }, { status: 400 });
  }

  const parsed = parseActivityInput(body);
  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  try {
    // On prépare les données pour Prisma
    const dbData = toDatabaseActivity(parsed.input);

    const activity = await prisma.activity.create({
      data: dbData
    });

    return Response.json({ id: activity.id }, { status: 201 });
  } catch (error) {
    // Log précis pour le développeur
    console.error("ERREUR CRÉATION ACTIVITÉ PRISMA :", error);

    return Response.json({
      error: "Impossible d’enregistrer l’activité en base de données.",
      details: error instanceof Error ? error.message : "Erreur inconnue"
    }, { status: 500 });
  }
}
