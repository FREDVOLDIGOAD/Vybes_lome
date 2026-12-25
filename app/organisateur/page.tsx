"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import type { Activity, ActivityCategory } from "@/lib/types";

const categories: ActivityCategory[] = ["Party", "Détente", "Concert", "Sport", "Social", "Food"];
const vibes: Activity["vibe"][] = ["Calme", "Modérée", "Animée", "Très animée"];
const defaultImage = "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1000&q=80";
type CreatorActivity = Pick<Activity, "id" | "title" | "location" | "startLabel" | "people">;

export default function CreatorPage() {
  const [ready, setReady] = useState(false);
  const [approved, setApproved] = useState(false);
  const [activities, setActivities] = useState<CreatorActivity[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const session = await fetch("/api/auth/me", { cache: "no-store" });
        if (session.status === 401) return;
        if (!session.ok) throw new Error("Impossible de vérifier le compte.");
        const user = await session.json() as { role: string; approvalStatus: string };
        if (user.role !== "CREATOR" || user.approvalStatus !== "APPROVED") {
          setError(user.approvalStatus === "REJECTED" ? "Ta demande a été refusée par l’administration." : "Ton compte créateur attend l’approbation de l’administration.");
          return;
        }
        setApproved(true);
        const response = await fetch("/api/creator/activities", { cache: "no-store" });
        if (!response.ok) throw new Error("Impossible de charger tes activités.");
        setActivities(await response.json() as CreatorActivity[]);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
      } finally {
        setReady(true);
      }
    }
    void load();
  }, []);

  async function createActivity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = {
      title: String(form.get("title") ?? ""),
      description: String(form.get("description") ?? ""),
      category: String(form.get("category") ?? ""),
      location: String(form.get("location") ?? ""),
      neighborhood: String(form.get("neighborhood") ?? ""),
      startLabel: String(form.get("startLabel") ?? ""),
      status: String(form.get("status") ?? ""),
      vibe: String(form.get("vibe") ?? ""),
      people: 0,
      price: String(form.get("price") ?? ""),
      image: String(form.get("image") || defaultImage),
      organizer: "",
      lat: Number(form.get("lat")),
      lng: Number(form.get("lng"))
    };
    try {
      const response = await fetch("/api/creator/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const reason = result && typeof result === "object" && "error" in result && typeof result.error === "string"
          ? result.error
          : "La publication a échoué.";
        throw new Error(reason);
      }
      const list = await fetch("/api/creator/activities", { cache: "no-store" });
      if (!list.ok) throw new Error("Activité publiée, mais impossible d’actualiser la liste.");
      setActivities(await list.json() as CreatorActivity[]);
      formElement.reset();
      setMessage("Activité publiée sur la carte.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "La publication a échoué.");
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/");
  }

  if (!ready) return <main className="admin-disabled"><p>Vérification de ton compte…</p></main>;
  return <main className="admin-page">
    <header className="admin-header"><Link className="brand" href="/"><span className="brand-mark">V</span><span>VYBE<span className="brand-dot">.</span></span></Link><button className="admin-back-link" onClick={logout}>Se déconnecter</button></header>
    <div className="admin-content">
      <div className="admin-heading"><div><div className="eyebrow">ESPACE CRÉATEUR</div><h1>Mes activités</h1><p>Publie tes sorties et rassemblements à Lomé.</p></div><Link className="admin-back-link" href="/">Voir le site</Link></div>
      {!approved ? <section className="admin-panel"><p>{error || "Connecte-toi pour accéder à ton espace."}</p><Link className="btn-primary" href="/connexion">Se connecter</Link></section> : <>
        {error && <p className="admin-error" role="alert">{error}</p>}
        {message && <p className="modal-note" role="status">{message}</p>}
        <section className="admin-panel creator-form-panel">
          <div className="admin-panel-heading"><div><h2>Créer une activité</h2><p>Elle sera visible immédiatement après publication.</p></div></div>
          <form className="creator-form" onSubmit={createActivity}>
            <label>Nom de l’activité<input name="title" maxLength={100} required/></label>
            <label>Description<textarea name="description" rows={3} maxLength={1000} required/></label>
            <div className="admin-form-grid">
              <label>Catégorie<select name="category" defaultValue="Social">{categories.map(item=><option key={item}>{item}</option>)}</select></label>
              <label>Statut<select name="status" defaultValue="upcoming"><option value="upcoming">À venir</option><option value="live">En ce moment</option></select></label>
              <label>Lieu<input name="location" maxLength={120} required/></label>
              <label>Quartier<input name="neighborhood" maxLength={80} required/></label>
              <label>Date / heure<input name="startLabel" maxLength={80} placeholder="Ex. Ce soir à 19 h" required/></label>
              <label>Ambiance<select name="vibe" defaultValue="Modérée">{vibes.map(item=><option key={item}>{item}</option>)}</select></label>
              <label>Prix<select name="price"><option>Gratuit</option><option>Payant</option></select></label>
              <label>Latitude<input name="lat" type="number" min="-90" max="90" step="any" defaultValue="6.1375" required/></label>
              <label>Longitude<input name="lng" type="number" min="-180" max="180" step="any" defaultValue="1.2228" required/></label>
            </div>
            <label>URL de l’image<input name="image" type="url" maxLength={500} placeholder={defaultImage}/></label>
            <button className="btn-primary full">Publier l’activité</button>
          </form>
        </section>
        <section className="admin-panel creator-activities"><h2>Activités publiées ({activities.length})</h2>{activities.length
          ? activities.map(item=><div className="creator-activity-row" key={item.id}><b>{item.title}</b><span>{item.location} · {item.startLabel}</span><small>{item.people} intéressés</small></div>)
          : <p>Aucune activité publiée pour le moment.</p>}</section>
      </>}
    </div>
  </main>;
}
