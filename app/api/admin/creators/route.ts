import { requireAdmin } from "@/backend/authorization";
import { prisma } from "@/backend/lib/prisma";

export async function GET(request: Request) {
  try {
    const admin = await requireAdmin(request);
    if (admin instanceof Response) return admin;
    const pending = await prisma.user.findMany({
      where: { role: "CREATOR", approvalStatus: "PENDING" },
      select: { id: true, email: true, displayName: true, createdAt: true },
      orderBy: { createdAt: "asc" }
    });
    return Response.json(pending, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Accès réservé à l’administration." }, { status: 500 });
  }
}
