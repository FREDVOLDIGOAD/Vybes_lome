import { PrismaClient } from "@prisma/client";
import { demoActivities } from "../../lib/demo-data";
import type { Activity } from "../../lib/types";

const prisma = new PrismaClient();

const categories: Record<Activity["category"], "PARTY" | "RELAXATION" | "CONCERT" | "SPORT" | "SOCIAL" | "FOOD" | "CULTURE" | "ART" | "BIEN_ETRE" | "EDUCATION" | "FAMILLE" | "MUSIQUE" | "TECHNOLOGIE" | "SHOPPING"> = {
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
const vibes: Record<Activity["vibe"], "CALM" | "MODERATE" | "LIVELY" | "VERY_LIVELY"> = {
  Calme: "CALM",
  "Modérée": "MODERATE",
  Animée: "LIVELY",
  "Très animée": "VERY_LIVELY"
};

async function seed() {
  for (const activity of demoActivities) {
    await prisma.activity.upsert({
      where: { id: activity.id },
      update: {},
      create: {
        id: activity.id,
        title: activity.title,
        description: activity.description,
        category: categories[activity.category],
        location: activity.location,
        neighborhood: activity.neighborhood,
        startLabel: activity.startLabel,
        status: activity.status === "live" ? "LIVE" : "UPCOMING",
        vibe: vibes[activity.vibe],
        people: activity.people,
        price: activity.price === "Gratuit" ? "FREE" : "PAID",
        image: activity.image,
        organizer: activity.organizer,
        latitude: activity.lat,
        longitude: activity.lng
      }
    });
  }
}

seed()
  .catch(error => {
    console.error("Échec du chargement des activités de démonstration :", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
