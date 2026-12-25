import { getVisitorHash, isSameOrigin } from "@/backend/auth";
import { prisma } from "@/backend/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) return Response.json({ error: "Origine de requête refusée." }, { status: 403 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Corps JSON invalide." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || typeof (body as Record<string, unknown>).joined !== "boolean") {
    return Response.json({ error: "État de participation invalide." }, { status: 400 });
  }
  try {
    const { id } = await params;
    const activity = await prisma.activity.findUnique({ where: { id }, select: { id: true, people: true } });
    if (!activity) return Response.json({ error: "Activité introuvable." }, { status: 404 });
    const { hash, cookie } = await getVisitorHash(request);
    const joined = (body as { joined: boolean }).joined;
    if (joined) {
      await prisma.participation.createMany({
        data: [{ activityId: id, visitorHash: hash }],
        skipDuplicates: true
      });
    } else {
      await prisma.participation.deleteMany({ where: { activityId: id, visitorHash: hash } });
    }
    const participantCount = await prisma.participation.count({ where: { activityId: id } });
    const headers = new Headers({ "Cache-Control": "no-store" });
    if (cookie) headers.append("Set-Cookie", cookie);
    return Response.json({ joined, people: activity.people + participantCount }, { headers });
  } catch (error) {
    console.error("Could not update activity participation:", error);
    return Response.json({ error: "Impossible d’enregistrer la participation." }, { status: 500 });
  }
}
