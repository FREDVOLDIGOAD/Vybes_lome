import { getSessionUser } from "@/backend/auth";
import { listCreatorActivities } from "@/backend/activities";

export type CreatorActivitySummary = Awaited<ReturnType<typeof listCreatorActivities>>[number];

export type CreatorDashboardData = {
  user: { id: string; email: string; displayName: string; approvalStatus: string };
  activities: CreatorActivitySummary[];
  totals: {
    activities: number;
    live: number;
    upcoming: number;
    interested: number;
    participants: number;
  };
  byCategory: { category: string; count: number }[];
  byStatus: { live: number; upcoming: number };
};

async function buildCreatorDashboard(request: Request): Promise<CreatorDashboardData> {
  const user = await getSessionUser(request);
  if (!user) throw new Error("Connexion requise.");
  if (user.role !== "CREATOR" || user.approvalStatus !== "APPROVED") throw new Error("Compte créateur non approuvé.");

  const activities = await listCreatorActivities(user.displayName);
  const totals = activities.reduce(
    (accumulator: { activities: number; live: number; upcoming: number; interested: number; participants: number }, activity: CreatorActivitySummary) => {
      accumulator.activities += 1;
      accumulator.interested += activity.people;
      accumulator.participants += activity.participants;
      if (activity.status === "live") accumulator.live += 1;
      else accumulator.upcoming += 1;
      return accumulator;
    },
    { activities: 0, live: 0, upcoming: 0, interested: 0, participants: 0 }
  );

  const categoryCounts = new Map<string, number>();
  for (const activity of activities) {
    categoryCounts.set(activity.category, (categoryCounts.get(activity.category) ?? 0) + 1);
  }
  const byCategory = [...categoryCounts.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((left, right) => right.count - left.count);

  return {
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      approvalStatus: user.approvalStatus
    },
    activities,
    totals,
    byCategory,
    byStatus: { live: totals.live, upcoming: totals.upcoming }
  };
}

export async function GET(request: Request): Promise<Response> {
  try {
    const data = await buildCreatorDashboard(request);
    return Response.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load creator dashboard:", error);
    return Response.json({ error: "Impossible de charger le tableau de bord." }, { status: 500 });
  }
}