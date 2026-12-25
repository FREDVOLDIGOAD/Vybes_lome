import type { Activity } from "./types";

export const demoActivities: Activity[] = [
  {
    id: "a1", lat: 6.1375, lng: 1.2228, title: "Chill & musique à la plage", description: "Un moment détente, musique et rencontres face à la mer. Viens avec tes amis ou en solo.",
    category: "Détente", location: "Plage de Lomé", neighborhood: "Lomé", startLabel: "En ce moment",
    status: "live", vibe: "Animée", people: 28, price: "Gratuit",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80", organizer: "Beach Friends"
  },
  {
    id: "a2", lat: 6.1725, lng: 1.2134, title: "Friday DJ Session", description: "Une soirée DJ, des sons afro et une bonne ambiance pour commencer le week-end.",
    category: "Party", location: "Lounge du centre", neighborhood: "Tokoin", startLabel: "Ce soir · 21:00",
    status: "upcoming", vibe: "Très animée", people: 64, price: "Payant",
    image: "https://images.unsplash.com/photo-1571266028243-d220c9c3b8a3?auto=format&fit=crop&w=1000&q=80", organizer: "VYBE Picks"
  },
  {
    id: "a3", lat: 6.1901, lng: 1.1682, title: "Rencontre & jeux de société", description: "Rencontre ouverte, jeux, discussions et nouvelles connaissances dans une ambiance conviviale.",
    category: "Social", location: "Café des amis", neighborhood: "Adidogomé", startLabel: "Aujourd'hui · 18:30",
    status: "upcoming", vibe: "Modérée", people: 12, price: "Gratuit",
    image: "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1000&q=80", organizer: "Lomé Social Club"
  },
  {
    id: "a4", lat: 6.1267, lng: 1.2489, title: "Live acoustique", description: "Musique live et découverte d'artistes locaux dans un cadre chaleureux.",
    category: "Concert", location: "Espace culturel", neighborhood: "Bè", startLabel: "En ce moment",
    status: "live", vibe: "Animée", people: 43, price: "Payant",
    image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1000&q=80", organizer: "Live Lomé"
  },
  {
    id: "a5", lat: 6.2205, lng: 1.1902, title: "Foot entre passionnés", description: "Un match amical, du fair-play et de nouvelles rencontres. Tous niveaux bienvenus.",
    category: "Sport", location: "Terrain de quartier", neighborhood: "Agoè", startLabel: "Demain · 16:00",
    status: "upcoming", vibe: "Animée", people: 18, price: "Gratuit",
    image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1000&q=80", organizer: "Foot Lomé"
  },
  {
    id: "a6", lat: 6.1654, lng: 1.1657, title: "Food & friends", description: "Découvrir de bonnes adresses, partager un repas et discuter entre nouveaux amis.",
    category: "Food", location: "Food court", neighborhood: "Amoutivé", startLabel: "Ce soir · 19:00",
    status: "upcoming", vibe: "Modérée", people: 9, price: "Payant",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80", organizer: "Foodies Togo"
  }
];
