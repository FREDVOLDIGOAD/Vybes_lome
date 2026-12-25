"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Activity as ActivityIcon, ArrowUpRight, BarChart3, CalendarDays, LayoutDashboard, MapPin, Pencil, Plus, Search, Trash2, Users, X } from "lucide-react";
import type { Activity, ActivityCategory } from "@/lib/types";

const categories: ActivityCategory[] = ["Party", "Détente", "Concert", "Sport", "Social", "Food"];
const vibes: Activity["vibe"][] = ["Calme", "Modérée", "Animée", "Très animée"];
const defaultImage = "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1000&q=80";
type AdminUser = { id: string; email: string; displayName: string; role: string };
type PendingCreator = { id: string; email: string; displayName: string; createdAt: string };

async function loadActivitiesFromDatabase(): Promise<Activity[]> {
  const response = await fetch("/api/activities", { cache: "no-store" });
  const data: unknown = await response.json();
  if (!response.ok) {
    const message = data && typeof data === "object" && "error" in data && typeof data.error === "string"
      ? data.error
      : "Impossible de charger les activités.";
    throw new Error(message);
  }
  if (!Array.isArray(data)) throw new Error("La réponse de la base de données est invalide.");
  return data as Activity[];
}

export default function AdminPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [editing, setEditing] = useState<Activity | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | Activity["status"]>("all");
  const [authState, setAuthState] = useState<"checking" | "required" | "forbidden" | "ready" | "error">("checking");
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [activeVisitors, setActiveVisitors] = useState(0);
  const [pendingCreators, setPendingCreators] = useState<PendingCreator[]>([]);

  useEffect(() => {
    let active = true;
    let interval: number | undefined;
    async function loadMetrics() {
      const response = await fetch("/api/admin/dashboard", { cache: "no-store" });
      if (!response.ok) throw new Error("Impossible de charger les statistiques.");
      const data = await response.json() as { activeVisitors: number };
      if (active) setActiveVisitors(data.activeVisitors);
    }
    async function loadPendingCreators() {
      const response = await fetch("/api/admin/creators", { cache: "no-store" });
      if (!response.ok) throw new Error("Impossible de charger les demandes créateur.");
      const data: unknown = await response.json();
      if (!Array.isArray(data)) throw new Error("La liste des demandes est invalide.");
      if (active) setPendingCreators(data as PendingCreator[]);
    }
    async function initialize() {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        if (response.status === 401) {
          if (active) setAuthState("required");
          return;
        }
        if (!response.ok) throw new Error("Impossible de vérifier la session.");
        const currentUser = await response.json() as AdminUser;
        if (currentUser.role !== "ADMIN") {
          if (active) setAuthState("forbidden");
          return;
        }
        if (active) setAdmin(currentUser);
        await Promise.all([
          loadActivitiesFromDatabase().then(data => { if (active) setActivities(data); }),
          loadMetrics(),
          loadPendingCreators()
        ]);
        if (!active) return;
        setAuthState("ready");
        setError("");
        setReady(true);
        interval = window.setInterval(() => {
          void Promise.all([loadMetrics(), loadPendingCreators()]).catch(caught => {
            if (active) setError(caught instanceof Error ? caught.message : "Impossible d’actualiser les statistiques.");
          });
        }, 10_000);
      } catch (caught) {
        if (active) {
          setError(caught instanceof Error ? caught.message : "Impossible de charger l’administration.");
          setAuthState("error");
          setReady(true);
        }
      }
    }
    void initialize();
    return () => {
      active = false;
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, []);

  async function reviewCreator(creator: PendingCreator, approvalStatus: "APPROVED" | "REJECTED") {
    setError("");
    try {
      const response = await fetch(`/api/admin/creators/${encodeURIComponent(creator.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approvalStatus })
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = result && typeof result === "object" && "error" in result && typeof result.error === "string"
          ? result.error
          : "La décision n’a pas pu être enregistrée.";
        throw new Error(message);
      }
      setPendingCreators(previous => previous.filter(item => item.id !== creator.id));
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "La décision n’a pas pu être enregistrée.");
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/");
  }

  async function saveActivity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const lat = Number(formData.get("lat"));
    const lng = Number(formData.get("lng"));
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      setError("Entre des coordonnées GPS valides.");
      return;
    }

    const activity: Activity = {
      id: editing?.id ?? `activity-${Date.now()}`,
      title: String(formData.get("title")).trim(),
      description: String(formData.get("description")).trim(),
      category: String(formData.get("category")) as ActivityCategory,
      location: String(formData.get("location")).trim(),
      neighborhood: String(formData.get("neighborhood")).trim(),
      startLabel: String(formData.get("startLabel")).trim(),
      status: String(formData.get("status")) as Activity["status"],
      vibe: String(formData.get("vibe")) as Activity["vibe"],
      people: Number(formData.get("people")),
      price: String(formData.get("price")) as Activity["price"],
      image: String(formData.get("image")).trim() || defaultImage,
      organizer: String(formData.get("organizer")).trim(),
      lat,
      lng
    };
    try {
      const response = await fetch(editing ? `/api/admin/activities/${editing.id}` : "/api/admin/activities", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(activity)
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = result && typeof result === "object" && "error" in result && typeof result.error === "string"
          ? result.error
          : "L’enregistrement a échoué.";
        throw new Error(message);
      }
      setActivities(await loadActivitiesFromDatabase());
      setEditing(null);
      setFormOpen(false);
      setError("");
    } catch (error) {
      setError(error instanceof Error ? error.message : "L’enregistrement a échoué.");
    }
  }

  async function deleteActivity(activity: Activity) {
    if (!window.confirm(`Supprimer « ${activity.title} » ?`)) return;
    try {
      const response = await fetch(`/api/admin/activities/${activity.id}`, { method: "DELETE" });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message = result && typeof result === "object" && "error" in result && typeof result.error === "string"
          ? result.error
          : "La suppression a échoué.";
        throw new Error(message);
      }
      setActivities(await loadActivitiesFromDatabase());
      setError("");
    } catch (error) {
      setError(error instanceof Error ? error.message : "La suppression a échoué.");
    }
  }

  function openForm(activity: Activity | null = null) {
    setEditing(activity);
    setFormOpen(true);
    setError("");
  }

  const liveCount = activities.filter(activity => activity.status === "live").length;
  const upcomingCount = activities.length - liveCount;
  const interestedCount = activities.reduce((total, activity) => total + activity.people, 0);
  const categoryBreakdown = categories.map(category => ({
    category,
    count: activities.filter(activity => activity.category === category).length
  }));
  const maxCategoryCount = Math.max(...categoryBreakdown.map(item => item.count), 1);
  const filteredActivities = activities.filter(activity => {
    const matchesStatus = statusFilter === "all" || activity.status === statusFilter;
    const searchableText = `${activity.title} ${activity.location} ${activity.neighborhood} ${activity.category}`.toLowerCase();
    return matchesStatus && searchableText.includes(query.toLowerCase());
  });

  if (authState === "checking") return <main className="admin-disabled"><p>Vérification de la session administrateur…</p></main>;
  if (authState === "required") return <main className="admin-disabled"><h1>Connexion administrateur</h1><p>Connecte-toi avec le compte administrateur pour ouvrir ce tableau de bord.</p><Link className="btn-primary" href="/connexion">Se connecter</Link><Link className="admin-back-link" href="/">Retour au site</Link></main>;
  if (authState === "forbidden") return <main className="admin-disabled"><h1>Accès réservé</h1><p>Ce compte n’a pas les droits d’administration.</p><button className="btn-primary" onClick={logout}>Se déconnecter</button></main>;
  if (authState === "error") return <main className="admin-disabled"><h1>Tableau de bord indisponible</h1><p role="alert">{error}</p><Link className="btn-primary" href="/">Retour au site</Link></main>;

  return <main className="admin-dashboard">
    <aside className="admin-sidebar">
      <Link className="brand" href="/"><span className="brand-mark">V</span><span>VYBE<span className="brand-dot">.</span></span></Link>
      <div className="admin-sidebar-label">MENU PRINCIPAL</div>
      <nav className="admin-sidebar-nav">
        <a className="selected" href="#overview"><LayoutDashboard size={17}/>Vue d’ensemble</a>
        <a href="#activities"><CalendarDays size={17}/>Activités<span className="admin-nav-count">{activities.length}</span></a>
      </nav>
      <div className="admin-sidebar-bottom">
        <div className="admin-sidebar-status"><span className="admin-status-dot"/>PostgreSQL local</div>
        <Link href="/" className="admin-site-link"><ArrowUpRight size={16}/>Voir le site</Link>
      </div>
    </aside>
    <div className="admin-main">
      <header className="admin-topbar"><div><span>VYBE</span><i>/</i><b>Administration</b></div><div><span>{admin?.displayName}</span><button className="admin-local-badge" onClick={logout}>Se déconnecter</button></div></header>
      <div className="admin-content">
        <section id="overview" className="admin-overview">
          <div className="admin-heading">
            <div><div className="eyebrow">ESPACE DE GESTION</div><h1>Vue d’ensemble</h1><p>Suivez et gérez les activités publiées sur VYBE.</p></div>
            <button className="btn-primary" onClick={()=>openForm()}><Plus size={17}/> Ajouter une activité</button>
          </div>
          <div className="admin-demo-warning"><b>Administration sécurisée</b><span>Les comptes créateurs sont approuvés ici. Les visiteurs actifs sont actualisés automatiquement.</span></div>
          {error && <p className="admin-error" role="alert">{error}</p>}
          <section className="admin-panel admin-presence-panel"><div className="admin-panel-heading"><div><h2>Visiteurs en ligne</h2><p>Activité détectée dans les 2 dernières minutes · actualisation toutes les 10 secondes</p></div><span className="admin-presence-count"><i/>{activeVisitors}</span></div></section>
          <section className="admin-panel admin-approvals-panel"><div className="admin-panel-heading"><div><h2>Demandes créateur</h2><p>Les nouveaux organisateurs doivent être approuvés avant de publier.</p></div><span className="admin-nav-count">{pendingCreators.length} en attente</span></div>
            {pendingCreators.length ? <div className="admin-creator-requests">{pendingCreators.map(creator=><article key={creator.id}><div><b>{creator.displayName}</b><span>{creator.email}</span><small>Demande du {new Date(creator.createdAt).toLocaleDateString("fr-FR")}</small></div><div><button className="creator-approve" onClick={()=>reviewCreator(creator,"APPROVED")}>Approuver</button><button className="creator-reject" onClick={()=>reviewCreator(creator,"REJECTED")}>Refuser</button></div></article>)}</div> : <p className="admin-empty">Aucune demande en attente.</p>}
          </section>
          <div className="admin-stat-grid">
            <article className="admin-stat-card"><div className="admin-stat-top"><span>Total activités</span><i className="stat-blue"><ActivityIcon size={18}/></i></div><strong>{activities.length}</strong><small>Activités enregistrées</small></article>
            <article className="admin-stat-card"><div className="admin-stat-top"><span>En direct</span><i className="stat-green"><span className="admin-status-dot"/></i></div><strong>{liveCount}</strong><small>Activités en ce moment</small></article>
            <article className="admin-stat-card"><div className="admin-stat-top"><span>À venir</span><i className="stat-purple"><CalendarDays size={18}/></i></div><strong>{upcomingCount}</strong><small>Activités programmées</small></article>
            <article className="admin-stat-card"><div className="admin-stat-top"><span>Intéressés</span><i className="stat-orange"><Users size={18}/></i></div><strong>{interestedCount}</strong><small>Total indiqué sur les activités</small></article>
          </div>
          <div className="admin-insights-grid">
            <section className="admin-panel">
              <div className="admin-panel-heading"><div><h2>Activités par catégorie</h2><p>Répartition des activités enregistrées</p></div><BarChart3 size={18}/></div>
              <div className="admin-category-chart">{categoryBreakdown.map(item=><div className="admin-category-row" key={item.category}><div><span>{item.category}</span><b>{item.count}</b></div><div className="admin-bar-track"><i style={{width:`${item.count/maxCategoryCount*100}%`}}/></div></div>)}</div>
            </section>
            <section className="admin-panel">
              <div className="admin-panel-heading"><div><h2>Statut des activités</h2><p>État actuel de votre catalogue</p></div><ActivityIcon size={18}/></div>
              <div className="admin-status-summary"><div className="admin-status-total"><strong>{activities.length}</strong><span>au total</span></div><div className="admin-status-track"><i className="live-segment" style={{width:`${activities.length ? liveCount/activities.length*100 : 0}%`}}/><i className="upcoming-segment" style={{width:`${activities.length ? upcomingCount/activities.length*100 : 0}%`}}/></div><div className="admin-status-legend"><span><i className="legend-live"/>En direct <b>{liveCount}</b></span><span><i className="legend-upcoming"/>À venir <b>{upcomingCount}</b></span></div></div>
            </section>
          </div>
        </section>
        <section id="activities" className="admin-activities-section">
          <div className="admin-list-heading"><div><div className="eyebrow">CATALOGUE</div><h2>Gestion des activités</h2><p>Modifiez les informations visibles sur la carte.</p></div><a href="/" className="admin-preview-link">Aperçu du site <ArrowUpRight size={15}/></a></div>
          <div className="admin-list-toolbar"><label className="admin-search"><Search size={16}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Rechercher une activité…"/></label><div className="admin-filters"><button className={statusFilter==="all"?"active":""} onClick={()=>setStatusFilter("all")}>Tout <span>{activities.length}</span></button><button className={statusFilter==="live"?"active":""} onClick={()=>setStatusFilter("live")}>En direct <span>{liveCount}</span></button><button className={statusFilter==="upcoming"?"active":""} onClick={()=>setStatusFilter("upcoming")}>À venir <span>{upcomingCount}</span></button></div></div>
          {!ready ? <p className="admin-empty">Chargement des activités…</p> : filteredActivities.length === 0 ? <p className="admin-empty">{activities.length===0?"Aucune activité. Ajoutez-en une pour la faire apparaître sur la carte.":"Aucun résultat pour cette recherche."}</p> :
            <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ACTIVITÉ</th><th>CATÉGORIE</th><th>STATUT</th><th>INTÉRESSÉS</th><th>PRIX</th><th>ACTIONS</th></tr></thead><tbody>{filteredActivities.map(activity=><tr key={activity.id}>
              <td><div className="admin-table-activity"><span className="admin-table-icon"><MapPin size={16}/></span><div><b>{activity.title}</b><small>{activity.location} · {activity.startLabel}</small></div></div></td>
              <td><span className="admin-category-tag">{activity.category}</span></td>
              <td><span className={`admin-table-status ${activity.status}`}>{activity.status==="live"?"En direct":"À venir"}</span></td>
              <td>{activity.people}</td><td>{activity.price}</td>
              <td><div className="admin-row-actions"><button className="admin-action-button" onClick={()=>openForm(activity)} aria-label={`Modifier ${activity.title}`}><Pencil size={15}/></button><button className="admin-action-button danger" onClick={()=>deleteActivity(activity)} aria-label={`Supprimer ${activity.title}`}><Trash2 size={15}/></button></div></td>
            </tr>)}</tbody></table></div>}
        </section>
      </div>
    </div>
    {formOpen && <div className="modal-backdrop" onClick={()=>setFormOpen(false)}><section className="modal admin-form-modal" role="dialog" aria-modal="true" aria-labelledby="admin-form-title" onClick={event=>event.stopPropagation()}>
      <div className="modal-head"><div><div className="eyebrow">GESTION LOCALE</div><h2 id="admin-form-title">{editing?"Modifier l’activité":"Ajouter une activité"}</h2></div><button className="icon-button" aria-label="Fermer" onClick={()=>setFormOpen(false)}><X/></button></div>
      <form onSubmit={saveActivity}>
        <label>Nom de l’activité<input name="title" required defaultValue={editing?.title}/></label>
        <label>Description<textarea name="description" rows={3} required defaultValue={editing?.description}/></label>
        <div className="admin-form-grid">
          <label>Catégorie<select name="category" defaultValue={editing?.category ?? "Social"}>{categories.map(category=><option key={category}>{category}</option>)}</select></label>
          <label>Statut<select name="status" defaultValue={editing?.status ?? "upcoming"}><option value="live">En ce moment</option><option value="upcoming">À venir</option></select></label>
          <label>Lieu<input name="location" required defaultValue={editing?.location}/></label>
          <label>Quartier<input name="neighborhood" required defaultValue={editing?.neighborhood}/></label>
          <label>Date / heure<input name="startLabel" required defaultValue={editing?.startLabel ?? "À venir"}/></label>
          <label>Organisateur<input name="organizer" required defaultValue={editing?.organizer ?? "VYBE"}/></label>
          <label>Ambiance<select name="vibe" defaultValue={editing?.vibe ?? "Modérée"}>{vibes.map(vibe=><option key={vibe}>{vibe}</option>)}</select></label>
          <label>Participants<input name="people" type="number" min="0" step="1" required defaultValue={editing?.people ?? 0}/></label>
          <label>Prix<select name="price" defaultValue={editing?.price ?? "Gratuit"}><option>Gratuit</option><option>Payant</option></select></label>
          <label>Latitude<input name="lat" type="number" step="any" min="-90" max="90" required defaultValue={editing?.lat ?? 6.1375}/></label>
          <label>Longitude<input name="lng" type="number" step="any" min="-180" max="180" required defaultValue={editing?.lng ?? 1.2228}/></label>
        </div>
        <label>URL de l’image<input name="image" type="url" defaultValue={editing?.image ?? defaultImage}/></label>
        <button className="btn-primary full" type="submit">{editing?"Enregistrer les modifications":"Créer l’activité"}</button>
      </form>
    </section></div>}
  </main>;
}
