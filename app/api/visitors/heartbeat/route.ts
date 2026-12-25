import { getVisitorHash, isSameOrigin } from "@/backend/auth";
import { prisma } from "@/backend/lib/prisma";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Origine de requête refusée." }, { status: 403 });
  try {
    const { hash, cookie } = await getVisitorHash(request);
    const now = new Date();
    await prisma.visitorSession.upsert({
      where: { tokenHash: hash },
      create: { tokenHash: hash, lastSeenAt: now },
      update: { lastSeenAt: now }
    });
    const joined = await prisma.participation.findMany({
      where: { visitorHash: hash },
      select: { activityId: true }
    });
    if (Math.random() < 0.01) {
      await prisma.visitorSession.deleteMany({ where: { lastSeenAt: { lt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } } });
    }
    const headers = new Headers({ "Cache-Control": "no-store" });
    if (cookie) headers.append("Set-Cookie", cookie);
    return Response.json({ joinedActivityIds: joined.map(item => item.activityId) }, { headers });
  } catch (error) {
    console.error("Could not update visitor heartbeat:", error);
    return Response.json({ error: "Impossible d’actualiser la présence." }, { status: 500 });
  }
}
