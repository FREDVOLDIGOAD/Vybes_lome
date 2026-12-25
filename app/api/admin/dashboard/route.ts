import { requireAdmin } from "@/backend/authorization";
import { prisma } from "@/backend/lib/prisma";

export async function GET(request: Request) {
  try {
    const admin = await requireAdmin(request);
    if (admin instanceof Response) return admin;
    const [activeVisitors] = await Promise.all([
      prisma.visitorSession.count({ where: { lastSeenAt: { gte: new Date(Date.now() - 2 * 60 * 1000) } } })
    ]);
    return Response.json({ activeVisitors, pendingCreators: 0 }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load admin dashboard metrics:", error);
    return Response.json({ error: "Impossible de charger les statistiques." }, { status: 500 });
  }
}
