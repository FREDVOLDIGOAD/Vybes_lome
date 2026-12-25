import { isSameOrigin } from "@/backend/auth";
import { requireAdmin } from "@/backend/authorization";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isSameOrigin(request)) return Response.json({ error: "Origine de requête refusée." }, { status: 403 });
  try {
    await requireAdmin(request);
    return Response.json({ error: "Les comptes créateurs n’existent plus. Cette fonctionnalité a été supprimée." }, { status: 410 });
  } catch {
    return Response.json({ error: "Accès réservé à l’administration." }, { status: 403 });
  }
}
