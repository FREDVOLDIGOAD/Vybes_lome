import { requireAdmin } from "@/backend/authorization";
import { prisma } from "@/backend/lib/prisma";

export async function GET(request: Request) {
  try {
    const admin = await requireAdmin(request);
    if (admin instanceof Response) return admin;
    const creators = await prisma.user.findMany({
      where: { role: "CREATOR" },
      select: { id: true, email: true, displayName: true, createdAt: true, approvalStatus: true },
      orderBy: { createdAt: "desc" }
    });
    return Response.json(creators, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Accès réservé à l’administration." }, { status: 500 });
  }
}
