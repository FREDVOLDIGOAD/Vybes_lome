import { isSameOrigin } from "@/backend/auth";
import { requireAdmin } from "@/backend/authorization";
import { prisma } from "@/backend/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) return Response.json({ error: "Origine de requête refusée." }, { status: 403 });
  const admin = await requireAdmin(request);
  if (admin instanceof Response) return admin;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Corps JSON invalide." }, { status: 400 });
  }
  const approvalStatus = (body as Record<string, unknown>)?.approvalStatus;
  if (approvalStatus !== "APPROVED" && approvalStatus !== "REJECTED") {
    return Response.json({ error: "Statut d'approbation invalide." }, { status: 400 });
  }

  try {
    const { id } = await params;
    const user = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
    if (!user || user.role !== "CREATOR") {
      return Response.json({ error: "Compte créateur introuvable." }, { status: 404 });
    }
    await prisma.user.update({ where: { id }, data: { approvalStatus } });
    return Response.json({ success: true, approvalStatus });
  } catch (error) {
    console.error("Could not review creator:", error);
    return Response.json({ error: "La décision n'a pas pu être enregistrée." }, { status: 500 });
  }
}
