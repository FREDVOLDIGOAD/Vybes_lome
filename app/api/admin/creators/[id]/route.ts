import { isSameOrigin } from "@/backend/auth";
import { requireAdmin } from "@/backend/authorization";
import { prisma } from "@/backend/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) return Response.json({ error: "Origine de requête refusée." }, { status: 403 });
  try {
    const admin = await requireAdmin(request);
    if (admin instanceof Response) return admin;
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Corps JSON invalide." }, { status: 400 });
    }
    if (!body || typeof body !== "object" || !["APPROVED", "REJECTED"].includes(String((body as Record<string, unknown>).approvalStatus))) {
      return Response.json({ error: "Décision d’approbation invalide." }, { status: 400 });
    }
    const { id } = await params;
    const approvalStatus = (body as { approvalStatus: "APPROVED" | "REJECTED" }).approvalStatus;
    await prisma.user.update({
      where: { id, role: "CREATOR" },
      data: { approvalStatus, approvedAt: approvalStatus === "APPROVED" ? new Date() : null }
    });
    return Response.json({ success: true });
  } catch (error) {
    console.error("Could not update creator approval:", error);
    return Response.json({ error: "Impossible de mettre à jour cette demande." }, { status: 500 });
  }
}
