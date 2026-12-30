"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, MapPin, Pencil, Plus, Trash2, TrendingUp, Users, X } from "lucide-react";
import type { Activity, ActivityCategory } from "@/lib/types";

type CreatorActivity = {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  neighborhood: string;
  startLabel: string;
  status: "live" | "upcoming";
  vibe: string;
  people: number;
  price: string;
  image: string;
  organizer: string;
  lat?: number;
  lng?: number;
  participants: number;
};

type CreatorDashboardData = {
  user: { id: string; email: string; displayName: string; approvalStatus: string };
  activities: CreatorActivity[];
  totals: { activities: number; live: number; upcoming: number; interested: number; participants: number };
  byCategory: { category: string; count: number }[];
  byStatus: { live: number; upcoming: number };
};

type ActivityForm = {
  title: string;
  description: string;
  category: ActivityCategory;
  location: string;
  neighborhood: string;
  startLabel: string;
  status: "live" | "upcoming";
  price: Activity["price"];
  image: string;
  lat: number;
  lng: number;
};

const categories: ActivityCategory[] = ["Party", "Détente", "Concert", "Sport", "Social", "Food", "Culture", "Art", "Bien-être", "Éducation", "Famille", "Musique", "Technologie", "Shopping"];
const vibes: Activity["vibe"][] = ["Calme", "Modérée", "Animée", "Très animée"];
const prices: Activity["price"][] = ["Gratuit", "Payant"];
const defaultImage = "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1000&q=80";

const blankForm: ActivityForm = {
  title: "",
  description: "",
  category: "Social",
  location: "",
  neighborhood: "",
  startLabel: "",
  status: "upcoming",
  price: "Gratuit",
  image: "",
  lat: 6.1375,
  lng: 1.2228
};

function formFromActivity(activity: CreatorActivity): ActivityForm {
  return {
    title: activity.title,
    description: activity.description,
    category: activity.category as ActivityCategory,
    location: activity.location,
    neighborhood: activity.neighborhood,
    startLabel: activity.startLabel,
    status: activity.status,
    price: activity.price as Activity["price"],
    image: activity.image === defaultImage ? "" : activity.image,
    lat: activity.lat ?? 6.1375,
    lng: activity.lng ?? 1.2228
  };
}

function StatCard({ label, value, hint, icon, tone }: { label: string; value: string | number; hint: string; icon: React.ReactNode; tone: "blue" | "green" | "purple" | "orange" }) {
  return (
    <article className="admin-stat-card">
      <div className="admin-stat-top"><span>{label}</span><i className={`stat-${tone}`}>{icon}</i></div>
      <strong>{value}</strong>
      <small>{hint}</small>
    </article>
  );
}

export default function CreatorDashboardPage() {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<CreatorDashboardData | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState<ActivityForm>(blankForm);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<"all" | "live" | "upcoming">("all");

  const loadDashboard = useCallback(async () => {
    try {
      const response = await fetch("/api/creator/dashboard", { cache: "no-store" });
      if (response.status === 401 || response.status === 403) {
        setError("Ton compte créateur n’est pas approuvé ou ta session a expiré.");
        return;
      }
      if (!response.ok) throw new Error("Impossible de charger le tableau de bord.");
      setData(await response.json() as CreatorDashboardData);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Une erreur est survenue.");
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void loadDashboard();
    }, 10000);
    return () => window.clearInterval(interval);
  }, [loadDashboard]);

  function updateField<K extends keyof ActivityForm>(key: K, value: ActivityForm[K]) {
    setForm(previous => ({ ...previous, [key]: value }));
  }

  function startCreate() {
    setEditingId(null);
    setForm(blankForm);
    setError("");
    setNotice("");
  }

  function cancelForm() {
    startCreate();
  }

  function startEdit(activity: CreatorActivity) {
    setEditingId(activity.id);
    setForm(formFromActivity(activity));
    setError("");
    setNotice("");
  }

function locateActivity() {
    if (!navigator.geolocation) {
      setError("GPS non disponible sur ce navigateur.");
      return;
    }
    setError("");
    navigator.geolocation.getCurrentPosition(
      pos => {
        updateField("lat", pos.coords.latitude);
        updateField("lng", pos.coords.longitude);
        setNotice("Position GPS détectée pour l'activité.");
      },
      () => setError("Autorise la localisation dans ton navigateur."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function saveActivity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      location: form.location.trim(),
      neighborhood: form.neighborhood.trim(),
      startLabel: form.startLabel.trim(),
      status: form.status,
      people: 0,
      price: form.price,
      image: form.image.trim() || defaultImage,
      organizer: "",
      lat: Number(form.lat),
      lng: Number(form.lng)
    };
    try {
      const response = await fetch(editingId ? `/api/creator/activities/${editingId}` : "/api/creator/activities", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const reason = result && typeof result === "object" && "error" in result && typeof result.error === "string" ? result.error : "La publication a échoué.";
        throw new Error(reason);
      }
      const wasEditing = Boolean(editingId);
      await loadDashboard();
      startCreate();
      setNotice(wasEditing ? "Activité mise à jour." : "Activité publiée sur la carte.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "La publication a échoué.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteActivity(activity: CreatorActivity) {
    if (!window.confirm(`Supprimer « ${activity.title} » ?`)) return;
    try {
      const response = await fetch(`/api/creator/activities/${encodeURIComponent(activity.id)}`, { method: "DELETE" });
      if (!response.ok) throw new Error("La suppression a échoué.");
      await loadDashboard();
      if (editingId === activity.id) startCreate();
      setNotice("Activité supprimée.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "La suppression a échoué.");
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/");
  }

  const filteredActivities = data ? data.activities.filter(activity => filter === "all" || activity.status === filter) : [];
  const maxCategory = Math.max(1, ...data?.byCategory.map(item => item.count) ?? [1]);

  if (!ready) return <main className="admin-disabled"><p>Chargement de ton tableau de bord…</p></main>;

  if (!data) {
    return (
      <main className="admin-page">
        <header className="admin-header">
          <Link className="brand" href="/"><span className="brand-mark">V</span><span>VYBE<span className="brand-dot">.</span></span></Link>
          <button className="admin-back-link" type="button" onClick={logout}>Se déconnecter</button>
        </header>
        <div className="admin-content">
          <section className="admin-panel">
            <h1>Accès refusé</h1>
            <p>{error || "Ton compte créateur n’est pas approuvé."}</p>
            <div className="create-actions">
              <Link className="btn-primary" href="/">Retour à l’accueil</Link>
              <Link className="btn-outline" href="/">Voir le site</Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-page creator-dashboard">
      <header className="admin-header">
        <Link className="brand" href="/"><span className="brand-mark">V</span><span>VYBE<span className="brand-dot">.</span></span></Link>
        <div className="admin-header-actions">
          <div className="creator-dashboard-user-card">
            <span className="creator-dashboard-user-name">{data.user.displayName}</span>
            <span className={`creator-dashboard-user-status ${data.user.approvalStatus === "APPROVED" ? "approved" : "pending"}`}>{data.user.approvalStatus === "APPROVED" ? "Créateur approuvé" : "En attente"}</span>
          </div>
          <button className="admin-back-link logout-button" type="button" onClick={logout}>Se déconnecter</button>
        </div>
      </header>

      <div className="admin-content">
        <div className="admin-heading">
          <div>
            <div className="eyebrow">ESPACE CRÉATEUR</div>
            <h1>Tableau de bord</h1>
            <p>Bon retour, {data.user.displayName}. Voici l’activité de tes publications sur VYBE.</p>
          </div>
          <button className="btn-primary" type="button" onClick={startCreate}><Plus size={17}/> Nouvelle activité</button>
        </div>

        {error && <p className="admin-error" role="alert">{error}</p>}
        {notice && <p className="modal-note" role="status">{notice}</p>}

        <section className="admin-stat-grid">
          <StatCard label="Mes activités" value={data.totals.activities} hint="Publications sur la carte" icon={<CalendarDays size={18}/>} tone="blue" />
          <StatCard label="En direct" value={data.totals.live} hint="Activités en ce moment" icon={<span className="admin-status-dot"/>} tone="green" />
          <StatCard label="À venir" value={data.totals.upcoming} hint="Activités programmées" icon={<CalendarDays size={18}/>} tone="purple" />
          <StatCard label="Participants" value={data.totals.participants} hint="Ont rejoint tes activités" icon={<Users size={18}/>} tone="orange" />
        </section>

        <div className="creator-dashboard-grid">
          <section className="admin-panel creator-dashboard-panel">
            <div className="admin-panel-heading">
              <div><h2>Répartition par catégorie</h2><p>Nombre d’activités par catégorie</p></div>
              <TrendingUp size={18}/>
            </div>
            {data.byCategory.length === 0 ? (
              <p className="admin-empty">Aucune activité pour l’instant.</p>
            ) : (
              <div className="admin-category-chart">
                {data.byCategory.slice(0, 8).map(item => (
                  <div key={item.category} className="admin-category-row">
                    <div><span>{item.category}</span><b>{item.count}</b></div>
                    <div className="admin-bar-track"><i style={{ width: `${(item.count / maxCategory) * 100}%` }}/></div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="admin-panel creator-dashboard-panel">
            <div className="admin-panel-heading">
              <div><h2>Répartition par statut</h2><p>Vue d’ensemble de ton catalogue</p></div>
              <MapPin size={18}/>
            </div>
            <div className="creator-status-summary">
              <div className="admin-status-total"><strong>{data.totals.activities}</strong><span>activités au total</span></div>
              <div className="admin-status-track">
                <i className="live-segment" style={{ width: `${data.totals.activities ? (data.totals.live / data.totals.activities) * 100 : 0}%` }}/>
                <i className="upcoming-segment" style={{ width: `${data.totals.activities ? (data.totals.upcoming / data.totals.activities) * 100 : 0}%` }}/>
              </div>
              <div className="admin-status-legend">
                <span><i className="legend-live"/>En direct <b>{data.byStatus.live}</b></span>
                <span><i className="legend-upcoming"/>À venir <b>{data.byStatus.upcoming}</b></span>
              </div>
            </div>
          </section>
        </div>

        <section className="admin-panel creator-activities">
          <div className="admin-list-heading">
            <div>
              <h2>Activités publiées</h2>
              <p>Gère tes activités et les personnes intéressées.</p>
            </div>
            <div className="admin-filters">
              <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>Tout <span>{data.totals.activities}</span></button>
              <button className={filter === "live" ? "active" : ""} onClick={() => setFilter("live")}>En direct <span>{data.totals.live}</span></button>
              <button className={filter === "upcoming" ? "active" : ""} onClick={() => setFilter("upcoming")}>À venir <span>{data.totals.upcoming}</span></button>
            </div>
          </div>

          {filteredActivities.length === 0 ? (
            <p className="admin-empty">{data.totals.activities === 0 ? "Aucune activité publiée. Clique sur « Nouvelle activité » pour commencer." : "Aucune activité dans ce filtre."}</p>
          ) : (
            <div className="creator-activity-list">
              {filteredActivities.map(activity => (
                <div className={`creator-activity-row${editingId === activity.id ? " editing" : ""}`} key={activity.id}>
                  <div className="creator-activity-info">
                    <b>{activity.title}</b>
                    <span>{activity.location} · {activity.startLabel}</span>
                  </div>
                  <small>{activity.people} intéressés · {activity.participants} participants · {activity.price}</small>
                  <div className="creator-activity-actions">
                    <button className="admin-action-button" type="button" onClick={() => startEdit(activity)} aria-label={`Modifier ${activity.title}`}><Pencil size={15}/></button>
                    <button className="admin-action-button danger" type="button" onClick={() => deleteActivity(activity)} aria-label={`Supprimer ${activity.title}`}><Trash2 size={15}/></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {editingId && (
          <section className="admin-panel creator-form-panel" id="creator-form">
            <div className="admin-panel-heading">
              <div>
                <h2>Modifier l’activité</h2>
                <p>Les changements sont visibles immédiatement sur la carte.</p>
              </div>
              <button className="btn-outline" type="button" onClick={cancelForm}><X size={17}/> Annuler</button>
            </div>

            <form className="creator-form" onSubmit={saveActivity}>
              <label>Nom de l’activité
                <input maxLength={100} required placeholder="Ex. Soirée débutant" value={form.title} onChange={event => updateField("title", event.target.value)}/>
              </label>
              <label>Description
                <textarea rows={3} maxLength={1000} required placeholder="Décris ton événement, le public et le déroulé." value={form.description} onChange={event => updateField("description", event.target.value)}/>
              </label>

              <div className="admin-form-grid">
                <label>Catégorie
                  <select value={form.category} onChange={event => updateField("category", event.target.value as ActivityCategory)}>
                    {categories.map(item => <option key={item}>{item}</option>)}
                  </select>
                </label>
                <label>Statut
                  <select value={form.status} onChange={event => updateField("status", event.target.value as "live" | "upcoming")}>
                    <option value="upcoming">À venir</option>
                    <option value="live">En ce moment</option>
                  </select>
                </label>
                <label>Lieu
                  <input maxLength={120} required placeholder="Ex. Champ de Mars" value={form.location} onChange={event => updateField("location", event.target.value)}/>
                </label>
                <label>Quartier
                  <input maxLength={80} required placeholder="Ex. Agoe" value={form.neighborhood} onChange={event => updateField("neighborhood", event.target.value)}/>
                </label>
                <label>Date / heure
                  <input maxLength={80} required placeholder="Ex. Ce soir à 19 h" value={form.startLabel} onChange={event => updateField("startLabel", event.target.value)}/>
                </label>
                <label>Prix
                  <select value={form.price} onChange={event => updateField("price", event.target.value as Activity["price"])}>
                    {prices.map(item => <option key={item}>{item}</option>)}
                  </select>
                </label>
                <label>Localisation
                  <input required placeholder="Colle un lien Google Maps ou les coordonnées (ex: 6.1375, 1.2228)" value={`${form.lat}, ${form.lng}`} onChange={event => {
                    const value = event.target.value;
                    const match = value.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
                    if (match) {
                      updateField("lat", Number(match[1]));
                      updateField("lng", Number(match[2]));
                    }
                  }}/>
                  <small>Colle la localisation depuis Google Maps.</small>
                </label>
              </div>

              <label>Image (facultatif)
                <input type="file" accept="image/*" onChange={event => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => updateField("image", String(reader.result));
                  reader.readAsDataURL(file);
                }}/>
                <small>Choisis une image depuis ton ordinateur. Laisse vide pour l’image par défaut.</small>
              </label>

              <div className="create-actions">
                <button className="btn-primary" type="submit" disabled={saving}>
                  {saving ? "Enregistrement…" : "Enregistrer les modifications"}
                </button>
                <button className="btn-outline" type="button" onClick={cancelForm} disabled={saving}><X size={16}/> Annuler</button>
              </div>
            </form>
          </section>
        )}

        {!editingId && (
          <section className="admin-panel creator-form-panel" id="creator-form">
            <div className="admin-panel-heading">
              <div>
                <h2>Créer une activité</h2>
                <p>Ton activité sera visible immédiatement après publication.</p>
              </div>
              <button className="btn-primary" type="button" onClick={startCreate}><Plus size={17}/> Nouvelle activité</button>
            </div>

            <form className="creator-form" onSubmit={saveActivity}>
              <label>Nom de l’activité
                <input maxLength={100} required placeholder="Ex. Soirée débutant" value={form.title} onChange={event => updateField("title", event.target.value)}/>
              </label>
              <label>Description
                <textarea rows={3} maxLength={1000} required placeholder="Décris ton événement, le public et le déroulé." value={form.description} onChange={event => updateField("description", event.target.value)}/>
              </label>

              <div className="admin-form-grid">
                <label>Catégorie
                  <select value={form.category} onChange={event => updateField("category", event.target.value as ActivityCategory)}>
                    {categories.map(item => <option key={item}>{item}</option>)}
                  </select>
                </label>
                <label>Statut
                  <select value={form.status} onChange={event => updateField("status", event.target.value as "live" | "upcoming")}>
                    <option value="upcoming">À venir</option>
                    <option value="live">En ce moment</option>
                  </select>
                </label>
                <label>Lieu
                  <input maxLength={120} required placeholder="Ex. Champ de Mars" value={form.location} onChange={event => updateField("location", event.target.value)}/>
                </label>
                <label>Quartier
                  <input maxLength={80} required placeholder="Ex. Cocody" value={form.neighborhood} onChange={event => updateField("neighborhood", event.target.value)}/>
                </label>
                <label>Date / heure
                  <input maxLength={80} required placeholder="Ex. Ce soir à 19 h" value={form.startLabel} onChange={event => updateField("startLabel", event.target.value)}/>
                </label>
                <label>Prix
                  <select value={form.price} onChange={event => updateField("price", event.target.value as Activity["price"])}>
                    {prices.map(item => <option key={item}>{item}</option>)}
                  </select>
                </label>
                <label>Localisation
                  <input required placeholder="Colle un lien Google Maps ou les coordonnées (ex: 6.1375, 1.2228)" value={`${form.lat}, ${form.lng}`} onChange={event => {
                    const value = event.target.value;
                    const match = value.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
                    if (match) {
                      updateField("lat", Number(match[1]));
                      updateField("lng", Number(match[2]));
                    }
                  }}/>
                  <small>Colle la localisation depuis Google Maps.</small>
                </label>
              </div>

              <label>Image (facultatif)
                <input type="file" accept="image/*" onChange={event => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => updateField("image", String(reader.result));
                  reader.readAsDataURL(file);
                }}/>
                <small>Choisis une image depuis ton ordinateur. Laisse vide pour l’image par défaut.</small>
              </label>

              <div className="create-actions">
                <button className="btn-primary" type="submit" disabled={saving}>
                  {saving ? "Publication…" : "Publier l’activité"}
                </button>
                <button className="btn-outline" type="button" onClick={cancelForm} disabled={saving}><X size={16}/> Annuler</button>
              </div>
            </form>
          </section>
        )}
      </div>
    </main>
  );
}