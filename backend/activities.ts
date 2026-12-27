import type {
  Activity as DbActivity,
  ActivityCategory as DbCategory,
  ActivityPrice as DbPrice,
  ActivityStatus as DbStatus,
  ActivityVibe as DbVibe
} from "@prisma/client";
import { prisma } from "./lib/prisma";
import type { Activity } from "../lib/types";

const categoryFromDb: Record<DbCategory, Activity["category"]> = {
  PARTY: "Party",
  RELAXATION: "Détente",
  CONCERT: "Concert",
  SPORT: "Sport",
  SOCIAL: "Social",
  FOOD: "Food",
  CULTURE: "Culture",
  ART: "Art",
  BIEN_ETRE: "Bien-être",
  EDUCATION: "Éducation",
  FAMILLE: "Famille",
  MUSIQUE: "Musique",
  TECHNOLOGIE: "Technologie",
  SHOPPING: "Shopping"
};
const vibeFromDb: Record<DbVibe, Activity["vibe"]> = {
  CALM: "Calme",
  MODERATE: "Modérée",
  LIVELY: "Animée",
  VERY_LIVELY: "Très animée"
};
function vibeFromParticipants(count: number): Activity["vibe"] {
  if (count >= 40) return "Très animée";
  if (count >= 20) return "Animée";
  if (count >= 5) return "Modérée";
  return "Calme";
}
const categoryToDb: Record<Activity["category"], DbCategory> = {
  Party: "PARTY",
  "Détente": "RELAXATION",
  Concert: "CONCERT",
  Sport: "SPORT",
  Social: "SOCIAL",
  Food: "FOOD",
  Culture: "CULTURE",
  Art: "ART",
  "Bien-être": "BIEN_ETRE",
  Éducation: "EDUCATION",
  Famille: "FAMILLE",
  Musique: "MUSIQUE",
  Technologie: "TECHNOLOGIE",
  Shopping: "SHOPPING"
};
const vibeToDb: Record<Activity["vibe"], DbVibe> = {
  Calme: "CALM",
  "Modérée": "MODERATE",
  Animée: "LIVELY",
  "Très animée": "VERY_LIVELY"
};

export type ActivityInput = Omit<Activity, "id" | "lat" | "lng" | "vibe" | "people"> & {
  lat?: number;
  lng?: number;
  vibe?: Activity["vibe"];
  people?: number;
};
export function toCreatorActivity(activity: ActivityWithParticipationCount) {
  const participantCount = activity._count?.participations ?? 0;
  return {
    id: activity.id,
    title: activity.title,
    description: activity.description,
    category: categoryFromDb[activity.category],
    location: activity.location,
    neighborhood: activity.neighborhood,
    startLabel: activity.startLabel,
    status: activity.status === "LIVE" ? "live" : "upcoming",
    vibe: vibeFromParticipants(participantCount),
    people: participantCount,
    price: activity.price === "FREE" ? "Gratuit" : "Payant",
    image: activity.image,
    organizer: activity.organizer,
    lat: activity.latitude ?? undefined,
    lng: activity.longitude ?? undefined,
    participants: participantCount
  };
}

export async function listCreatorActivities(organizer: string): Promise<ReturnType<typeof toCreatorActivity>[]> {
  const activities = await prisma.activity.findMany({
    where: { organizer },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { participations: true } } }
  });
  return activities.map(toCreatorActivity);
}

export type ParsedActivityInput = { input: ActivityInput } | { error: string };

type ActivityWithParticipationCount = DbActivity & { _count?: { participations: number } };

export function toPublicActivity(activity: ActivityWithParticipationCount): Activity {
  const participantCount = activity._count?.participations ?? 0;
  return {
    id: activity.id,
    title: activity.title,
    description: activity.description,
    category: categoryFromDb[activity.category],
    location: activity.location,
    neighborhood: activity.neighborhood,
    startLabel: activity.startLabel,
    status: activity.status === "LIVE" ? "live" : "upcoming",
    vibe: vibeFromParticipants(participantCount),
    people: participantCount,
    price: activity.price === "FREE" ? "Gratuit" : "Payant",
    image: activity.image,
    organizer: activity.organizer,
    lat: activity.latitude ?? undefined,
    lng: activity.longitude ?? undefined
  };
}

export async function listActivities(): Promise<Activity[]> {
  const activities = await prisma.activity.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    include: { _count: { select: { participations: true } } }
  });
  return activities.map(toPublicActivity);
}

export function parseActivityInput(value: unknown): ParsedActivityInput {
  if (!value || typeof value !== "object") return { error: "Le corps doit être un objet JSON." };
  const input = value as Record<string, unknown>;
  const categories = Object.keys(categoryToDb);
  const vibes = Object.keys(vibeToDb);
const prices = ["Gratuit", "Payant"];
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const location = typeof input.location === "string" ? input.location.trim() : "";
  const neighborhood = typeof input.neighborhood === "string" ? input.neighborhood.trim() : "";
  const startLabel = typeof input.startLabel === "string" ? input.startLabel.trim() : "";
  const organizer = typeof input.organizer === "string" ? input.organizer.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const image = typeof input.image === "string" ? input.image.trim() : "";
  let imageUrlAllowed = false;
  if (image.startsWith("data:image/")) {
    imageUrlAllowed = /^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(image);
  } else {
    try {
      const parsedImageUrl = new URL(image);
      imageUrlAllowed = parsedImageUrl.protocol === "http:" || parsedImageUrl.protocol === "https:";
    } catch {
      imageUrlAllowed = false;
    }
  }
  const people = typeof input.people === "number" ? input.people : 0;
  const lat = input.lat;
  const lng = input.lng;
  const invalidFields: string[] = [];
  if (!title) invalidFields.push("title");
  if (title.length > 100) invalidFields.push("title");
  if (!description) invalidFields.push("description");
  if (description.length > 1000) invalidFields.push("description");
  if (!location) invalidFields.push("location");
  if (location.length > 120) invalidFields.push("location");
  if (!neighborhood) invalidFields.push("neighborhood");
  if (neighborhood.length > 80) invalidFields.push("neighborhood");
  if (!startLabel) invalidFields.push("startLabel");
  if (startLabel.length > 80) invalidFields.push("startLabel");
  if (!organizer) invalidFields.push("organizer");
  if (organizer.length > 60) invalidFields.push("organizer");
  if (!image) invalidFields.push("image");
  if (image.length > 5000000 || !imageUrlAllowed) invalidFields.push("image");
  const vibe = typeof input.vibe === "string" && vibes.includes(input.vibe) ? input.vibe : "Modérée";
  if (typeof input.category !== "string" || !categories.includes(input.category)) invalidFields.push("category");
  if (input.status !== "live" && input.status !== "upcoming") invalidFields.push("status");
  if (typeof input.price !== "string" || !prices.includes(input.price)) invalidFields.push("price");
  if (input.people !== undefined && (!Number.isInteger(people) || people < 0 || people > 100000)) invalidFields.push("people");
  if (lat !== undefined && (typeof lat !== "number" || !Number.isFinite(lat) || lat < -90 || lat > 90)) invalidFields.push("lat");
  if (lng !== undefined && (typeof lng !== "number" || !Number.isFinite(lng) || lng < -180 || lng > 180)) invalidFields.push("lng");
  if (invalidFields.length) return { error: `Champs invalides : ${invalidFields.join(", ")}.` };

  return {
    input: {
      title,
      description,
      category: input.category as Activity["category"],
      location,
      neighborhood,
      startLabel,
      status: input.status as Activity["status"],
      vibe: vibe as Activity["vibe"],
      people,
      price: input.price as Activity["price"],
      image,
      organizer,
      ...(typeof lat === "number" ? { lat } : {}),
      ...(typeof lng === "number" ? { lng } : {})
    }
  };
}

export function toDatabaseActivity(input: ActivityInput) {
  const vibe = input.vibe ?? "Modérée";
  return {
    title: input.title,
    description: input.description,
    category: categoryToDb[input.category],
    location: input.location,
    neighborhood: input.neighborhood,
    startLabel: input.startLabel,
    status: (input.status === "live" ? "LIVE" : "UPCOMING") as DbStatus,
    vibe: vibeToDb[vibe],
    people: input.people ?? 0,
    price: (input.price === "Gratuit" ? "FREE" : "PAID") as DbPrice,
    image: input.image,
    organizer: input.organizer,
    latitude: input.lat ?? null,
    longitude: input.lng ?? null
  };
}

export function updateDatabaseActivity(id: string, input: ActivityInput) {
  return prisma.activity.update({
    where: { id },
    data: toDatabaseActivity(input)
  });
}
