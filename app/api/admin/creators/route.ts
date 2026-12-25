import { requireAdmin } from "@/backend/authorization";
import { prisma } from "@/backend/lib/prisma";

export async function GET(request: Request) {
  try {
    const admin = await requireAdmin(request);
    if (admin instanceof Response) return admin;
    const creators = await prisma.user.findMany({
      where: { role: "CREATOR", approvalStatus: "PENDING" },
      select: { id: true, email: true, displayName: true, createdAt: true },
      orderBy: { createdAt: "asc" }
    });
    return Response.json(creators, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load pending creators:", error);
    return Response.json({ error: "Impossible de charger les demandes." }, { status: 500 });
  }
}
