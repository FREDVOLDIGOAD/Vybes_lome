import { requireAdmin } from "@/backend/authorization";

export async function GET(request: Request) {
  try {
    const admin = await requireAdmin(request);
    if (admin instanceof Response) return admin;
    return Response.json([], { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Accès réservé à l’administration." }, { status: 500 });
  }
}
