import type { Metadata } from "next";
import { VisitorPresenceProvider } from "@/components-visitor-presence";
import "./globals.css";

export const metadata: Metadata = {
  title: "VYBE — La ville. L'ambiance. Les gens.",
  description: "Découvre où ça bouge à Lomé. Activités, événements et rassemblements spontanés."
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body><VisitorPresenceProvider>{children}</VisitorPresenceProvider></body></html>;
}
