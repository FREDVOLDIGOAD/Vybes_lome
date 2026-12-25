import { clearSessionCookie, isSameOrigin } from "@/backend/auth";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Origine de requête refusée." }, { status: 403 });
  return Response.json({ success: true }, { headers: { "Set-Cookie": clearSessionCookie() } });
}
