export type ActivityCategory = "Party" | "Détente" | "Concert" | "Sport" | "Social" | "Food" | "Culture" | "Art" | "Bien-être" | "Éducation" | "Famille" | "Musique" | "Technologie" | "Shopping";

export type Activity = {
  id: string;
  title: string;
  description: string;
  category: ActivityCategory;
  location: string;
  neighborhood: string;
  startLabel: string;
  status: "live" | "upcoming";
  vibe: "Calme" | "Modérée" | "Animée" | "Très animée";
  people: number;
  price: "Gratuit" | "Payant";
  image: string;
  organizer: string;
  lat?: number;
  lng?: number;
};
