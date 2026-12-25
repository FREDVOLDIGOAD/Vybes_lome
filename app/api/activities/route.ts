import { listActivities } from "@/backend/activities";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json(await listActivities(), {
      headers: { "Cache-Control": "no-store" }
    });
  } catch (error) {
    console.error("Could not load activities from PostgreSQL:", error);
    return Response.json({ error: "Impossible de charger les activités." }, { status: 500 });
  }
}
