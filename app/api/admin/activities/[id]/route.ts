import { parseActivityInput, toDatabaseActivity } from "@/backend/activities";
import { isSameOrigin } from "@/backend/auth";
import { requireAdmin } from "@/backend/authorization";
import { prisma } from "@/backend/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteContext) {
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
    const { id } = await params;
    await prisma.activity.update({ where: { id }, data: toDatabaseActivity(parsed.input) });
    return Response.json({ success: true });
  } catch (error) {
    console.error("Could not update activity in PostgreSQL:", error);
    return Response.json({ error: "Impossible de modifier l’activité." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) return Response.json({ error: "Origine de requête refusée." }, { status: 403 });
  const admin = await requireAdmin(request);
  if (admin instanceof Response) return admin;

  try {
    const { id } = await params;
    await prisma.activity.delete({ where: { id } });
    return Response.json({ success: true });
  } catch (error) {
    console.error("Could not delete activity from PostgreSQL:", error);
    return Response.json({ error: "Impossible de supprimer l’activité." }, { status: 500 });
  }
}
