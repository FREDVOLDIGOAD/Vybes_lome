"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";

type VisitorPresenceValue = {
  joinedActivityIds: string[];
  setJoinedActivityIds: (update: (previous: string[]) => string[]) => void;
};

const VisitorPresenceContext = createContext<VisitorPresenceValue | null>(null);

export function VisitorPresenceProvider({ children }: { children: ReactNode }) {
  const [joinedActivityIds, setJoinedActivityIds] = useState<string[]>([]);
  useEffect(() => {
    let active = true;
    async function heartbeat() {
      try {
        const response = await fetch("/api/visitors/heartbeat", { method: "POST", cache: "no-store" });
        if (!response.ok) throw new Error(`Visitor heartbeat failed with HTTP ${response.status}.`);
        const data = await response.json() as { joinedActivityIds: string[] };
        if (active) setJoinedActivityIds(data.joinedActivityIds);
      } catch (error) {
        console.error("Visitor presence update failed:", error);
      }
    }
    void heartbeat();
    const interval = window.setInterval(heartbeat, 30_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);
  return <VisitorPresenceContext.Provider value={{ joinedActivityIds, setJoinedActivityIds }}>{children}</VisitorPresenceContext.Provider>;
}

export function useVisitorPresence() {
  const context = useContext(VisitorPresenceContext);
  if (!context) throw new Error("useVisitorPresence must be used inside VisitorPresenceProvider.");
  return context;
}
