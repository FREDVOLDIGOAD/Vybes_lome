import { getSessionUser } from "@/backend/auth";

export async function GET(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) return Response.json({ error: "Connexion requise." }, { status: 401 });
    return Response.json(user, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not read account session:", error);
    return Response.json({ error: "Session indisponible." }, { status: 500 });
  }
}
