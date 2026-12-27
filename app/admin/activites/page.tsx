"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Activity as ActivityIcon, ArrowUpRight, CalendarDays, LayoutDashboard, MapPin, Pencil, Plus, Search, Trash2, Users, X } from "lucide-react";
import type { Activity, ActivityCategory } from "@/lib/types";

type AdminUser = { id: string; email: string; displayName: string; role: string };

export default function AdminActivitesPage() {
  const [authState, setAuthState] = useState<"checking" | "required" | "forbidden" | "ready" | "error">("checking");
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [pendingCreators, setPendingCreators] = useState<{ length: number }>({ length: 0 });
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "live" | "upcoming">("all");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState<Activity | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const categories: ActivityCategory[] = ["Party", "Détente", "Concert", "Sport", "Social", "Food", "Culture", "Art", "Bien-être", "Éducation", "Famille", "Musique", "Technologie", "Shopping"];
  const vibes: Activity["vibe"][] = ["Calme", "Modérée", "Animée", "Très animée"];
  const defaultImage = "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1000&q=80";

  async function loadActivities() {
    try {
      const response = await fetch("/api/activities", { cache: "no-store" });
      if (!response.ok) throw new Error("Impossible de charger les activités");
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Données invalides");
      setActivities(data as Activity[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    }
  }

  async function loadPendingCreators() {
    try {
      const response = await fetch("/api/admin/creators", { cache: "no-store" });
      if (!response.ok) throw new Error("Impossible de charger les créateurs");
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Liste invalide");
      setPendingCreators({ length: data.filter((c: { approvalStatus: string }) => c.approvalStatus === "PENDING").length });
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    let active = true;
    async function initialize() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.status === 401) { setAuthState("required"); setReady(true); return; }
        if (!res.ok) throw new Error("Session invalide");
        const user = await res.json() as AdminUser;
        if (user.role !== "ADMIN") { setAuthState("forbidden"); setReady(true); return; }
        setAdmin(user);
        await Promise.all([loadActivities(), loadPendingCreators()]);
        setAuthState("ready");
        setReady(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Erreur");
        setAuthState("error");
        setReady(true);
      }
    }
    void initialize();
    return () => { active = false; };
  }, []);

  async function saveActivity(event: React.FormEvent<HTMLFormElement>) {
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
      people: 0,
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
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result?.error ?? "L’enregistrement a échoué.");
      }
      await loadActivities();
      setEditing(null);
      setFormOpen(false);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "L’enregistrement a échoué.");
    }
  }

  async function deleteActivity(id: string) {
    if (!window.confirm("Supprimer cette activité ?")) return;
    try {
      const response = await fetch(`/api/admin/activities/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("La suppression a échoué.");
      await loadActivities();
    } catch (e) {
      setError(e instanceof Error ? e.message : "La suppression a échoué.");
    }
  }

  function openForm(activity: Activity | null = null) {
    setEditing(activity);
    setFormOpen(true);
    setError("");
  }

  const liveCount = activities.filter(a => a.status === "live").length;
  const upcomingCount = activities.length - liveCount;
  const filteredActivities = activities.filter(a => {
    const matchesStatus = statusFilter === "all" || a.status === statusFilter;
    const searchableText = `${a.title} ${a.location} ${a.neighborhood} ${a.category}`.toLowerCase();
    return matchesStatus && searchableText.includes(query.toLowerCase());
  });

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/");
  }

  if (authState === "checking") return <main className="admin-disabled"><p>Vérification…</p></main>;
  if (authState === "required") return <main className="admin-disabled"><h1>Accès requis</h1><p>Connecte-toi avec un compte admin.</p><Link className="btn-primary" href="/connexion">Se connecter</Link></main>;
  if (authState === "forbidden") return <main className="admin-disabled"><h1>Accès réservé</h1><button className="btn-primary" onClick={logout}>Déconnexion</button></main>;
  if (authState === "error") return <main className="admin-disabled"><h1>Indisponible</h1><p role="alert">{error}</p><Link className="btn-primary" href="/connexion">Se connecter</Link></main>;

  return (
    <main className="admin-dashboard">
      <aside className="admin-sidebar">
        <Link className="brand" href="/"><span className="brand-mark">V</span><span>VYBE</span></Link>
        <div className="admin-sidebar-label">MENU PRINCIPAL</div>
        <nav className="admin-sidebar-nav">
          <Link href="/admin"><LayoutDashboard size={17}/>Vue d’ensemble</Link>
          <Link className="selected" href="/admin/activites"><CalendarDays size={17}/>Activités<span className="admin-nav-count">{activities.length}</span></Link>
          <Link href="/admin/createurs"><Users size={17}/>Créateurs<span className="admin-nav-count">{pendingCreators.length}</span></Link>
        </nav>
        <div className="admin-sidebar-bottom">
          <Link href="/" className="admin-site-link"><ArrowUpRight size={16}/>Voir le site</Link>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button className="admin-menu-toggle" onClick={()=>setMobileMenuOpen(v=>!v)} aria-label="Menu">☰</button>
          <div><span>VYBE</span><i>/</i><b>Activités</b></div>
          <div><span>{admin?.displayName}</span><button className="admin-local-badge logout-button" onClick={logout}>Se déconnecter</button></div>
        </header>
        {mobileMenuOpen && (
          <nav className="admin-mobile-nav">
            <Link href="/admin" onClick={()=>setMobileMenuOpen(false)}><LayoutDashboard size={17}/>Vue d’ensemble</Link>
            <Link href="/admin/activites" onClick={()=>setMobileMenuOpen(false)}><CalendarDays size={17}/>Activités</Link>
            <Link href="/admin/createurs" onClick={()=>setMobileMenuOpen(false)}><Users size={17}/>Créateurs</Link>
            <Link href="/" onClick={()=>setMobileMenuOpen(false)}><ArrowUpRight size={16}/>Voir le site</Link>
          </nav>
        )}

        <div className="admin-content">
          <section className="admin-overview">
            <div className="admin-heading">
              <div>
                <div className="eyebrow">CATALOGUE</div>
                <h1>Gestion des activités</h1>
                <p>Modifiez les informations visibles sur la carte.</p>
              </div>
              <button className="btn-primary" onClick={()=>openForm()}><Plus size={17}/> Ajouter une activité</button>
            </div>
            {error && <p className="admin-error" role="alert">{error}</p>}

            <div className="admin-list-toolbar">
              <label className="admin-search">
                <Search size={16}/>
                <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une activité…"/>
              </label>
              <div className="admin-filters">
                <button className={statusFilter==="all"?"active":""} onClick={()=>setStatusFilter("all")}>Tout <span>{activities.length}</span></button>
                <button className={statusFilter==="live"?"active":""} onClick={()=>setStatusFilter("live")}>En direct <span>{liveCount}</span></button>
                <button className={statusFilter==="upcoming"?"active":""} onClick={()=>setStatusFilter("upcoming")}>À venir <span>{upcomingCount}</span></button>
              </div>
            </div>

            {!ready ? <p className="admin-empty">Chargement…</p> : filteredActivities.length === 0 ? (
              <p className="admin-empty">{activities.length===0?"Aucune activité. Ajoutez-en une.":"Aucun résultat pour cette recherche."}</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>ACTIVITÉ</th><th>CATÉGORIE</th><th>STATUT</th><th>INTÉRESSÉS</th><th>PRIX</th><th>ACTIONS</th></tr></thead>
                  <tbody>
                    {filteredActivities.map(activity => (
                      <tr key={activity.id}>
                        <td><div className="admin-table-activity"><span className="admin-table-icon"><MapPin size={16}/></span><div><b>{activity.title}</b><small>{activity.location} · {activity.startLabel}</small></div></div></td>
                        <td><span className="admin-category-tag">{activity.category}</span></td>
                        <td><span className={`admin-table-status ${activity.status}`}>{activity.status==="live"?"En direct":"À venir"}</span></td>
                        <td>{activity.people}</td>
                        <td>{activity.price}</td>
                        <td><div className="admin-row-actions"><button className="admin-action-button" onClick={()=>openForm(activity)} aria-label={`Modifier ${activity.title}`}><Pencil size={15}/></button><button className="admin-action-button danger" onClick={()=>deleteActivity(activity.id)} aria-label={`Supprimer ${activity.title}`}><Trash2 size={15}/></button></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {formOpen && (
            <div className="modal-backdrop" onClick={()=>setFormOpen(false)}>
              <section className="modal admin-form-modal" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}>
                <div className="modal-head">
                  <div><div className="eyebrow">GESTION</div><h2>{editing?"Modifier":"Ajouter"} une activité</h2></div>
                  <button className="icon-button" aria-label="Fermer" onClick={()=>setFormOpen(false)}><X/></button>
                </div>
                <form onSubmit={saveActivity}>
                  <label>Nom de l’activité<input name="title" required defaultValue={editing?.title}/></label>
                  <label>Description<textarea name="description" rows={3} required defaultValue={editing?.description}/></label>
                  <div className="admin-form-grid">
                    <label>Catégorie<select name="category" defaultValue={editing?.category ?? "Social"}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
                    <label>Statut<select name="status" defaultValue={editing?.status ?? "upcoming"}><option value="live">En ce moment</option><option value="upcoming">À venir</option></select></label>
                    <label>Lieu<input name="location" required defaultValue={editing?.location}/></label>
                    <label>Quartier<input name="neighborhood" required defaultValue={editing?.neighborhood}/></label>
                    <label>Date / heure<input name="startLabel" required defaultValue={editing?.startLabel ?? "À venir"}/></label>
                    <label>Organisateur<input name="organizer" required defaultValue={editing?.organizer ?? "VYBE"}/></label>
                    <label>Prix<select name="price" defaultValue={editing?.price ?? "Gratuit"}><option>Gratuit</option><option>Payant</option></select></label>

                    <label>Latitude<input name="lat" type="number" step="any" min="-90" max="90" required defaultValue={editing?.lat ?? 6.1375}/></label>
                    <label>Longitude<input name="lng" type="number" step="any" min="-180" max="180" required defaultValue={editing?.lng ?? 1.2228}/></label>
                  </div>
                  <label>URL de l’image<input name="image" type="url" defaultValue={editing?.image ?? defaultImage}/></label>
                  <button className="btn-primary full" type="submit">{editing?"Enregistrer":"Créer"}</button>
                </form>
              </section>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}