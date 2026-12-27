"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, BarChart3, CalendarDays, LayoutDashboard, MapPin, Users, X } from "lucide-react";
import type { Activity } from "@/lib/types";

type AdminUser = { id: string; email: string; displayName: string; role: string };
type PendingCreator = { id: string; email: string; displayName: string; createdAt: string; approvalStatus: string };

export default function AdminPage() {
  const [authState, setAuthState] = useState<"checking" | "required" | "forbidden" | "ready" | "error">("checking");
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [activeVisitors, setActiveVisitors] = useState(0);
  const [pendingCreators, setPendingCreators] = useState<PendingCreator[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      const response = await fetch("/api/admin/dashboard", { cache: "no-store" });
      if (!response.ok) throw new Error("Impossible de charger les statistiques");
      const data = await response.json() as { activeVisitors: number };
      setActiveVisitors(data.activeVisitors);
    } catch {
      // ignore
    }
  }

  async function loadPendingCreators() {
    try {
      const response = await fetch("/api/admin/creators", { cache: "no-store" });
      if (!response.ok) throw new Error("Impossible de charger les créateurs");
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Liste invalide");
      setPendingCreators((data as { approvalStatus?: string }[]).filter(c => c.approvalStatus === "PENDING") as PendingCreator[]);
    } catch {
      // ignore
    }
  }

  async function loadActivities() {
    try {
      const response = await fetch("/api/activities", { cache: "no-store" });
      if (!response.ok) throw new Error("Impossible de charger les activités");
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Données invalides");
      setActivities(data as Activity[]);
    } catch {
      setActivities([]);
    }
  }

  useEffect(() => {
    let active = true;
    async function initialize() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.status === 401) { setAuthState("required"); return; }
        if (!res.ok) throw new Error("Session invalide");
        const user = await res.json() as AdminUser;
        if (user.role !== "ADMIN") { setAuthState("forbidden"); return; }
        setAdmin(user);
        await Promise.all([loadDashboard(), loadPendingCreators(), loadActivities()]);
        setAuthState("ready");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Erreur");
        setAuthState("error");
      }
    }
    void initialize();
    const interval = window.setInterval(() => {
      void Promise.all([loadDashboard(), loadPendingCreators()]);
    }, 10000);
    return () => { active = false; window.clearInterval(interval); };
  }, []);

  const liveCount = activities.filter(a => a.status === "live").length;
  const upcomingCount = activities.length - liveCount;
  const interestedCount = activities.reduce((total, a) => total + a.people, 0);

  async function reviewCreator(id: string, status: "APPROVED" | "REJECTED") {
    setError("");
    try {
      const response = await fetch(`/api/admin/creators/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approvalStatus: status })
      });
      if (!response.ok) throw new Error("La décision n’a pas pu être enregistrée");
      await loadPendingCreators();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/");
  }

  if (authState === "checking") return <main className="admin-disabled"><p>Vérification de la session…</p></main>;
  if (authState === "required") return <main className="admin-disabled"><h1>Accès administrateur requis</h1><p>Ce tableau de bord est réservé à l’administration.</p><Link className="btn-primary" href="/admin/login">Se connecter</Link></main>;
  if (authState === "forbidden") return <main className="admin-disabled"><h1>Accès réservé</h1><p>Ce compte n’a pas les droits d’administration.</p><button className="btn-primary" onClick={logout}>Se déconnecter</button></main>;
  if (authState === "error") return <main className="admin-disabled"><h1>Tableau de bord indisponible</h1><p role="alert">{error}</p><button className="btn-primary" onClick={() => window.location.assign("/")}>Retour à l’accueil</button></main>;

  return (
    <main className="admin-dashboard">
      <aside className="admin-sidebar">
        <Link className="brand" href="/"><span className="brand-mark">V</span><span>VYBE</span></Link>
        <div className="admin-sidebar-label">MENU PRINCIPAL</div>
        <nav className="admin-sidebar-nav">
          <Link className="selected" href="/admin"><LayoutDashboard size={17}/>Vue d’ensemble</Link>
          <Link href="/admin/activites"><CalendarDays size={17}/>Activités<span className="admin-nav-count">{activities.length}</span></Link>
          <Link href="/admin/createurs"><Users size={17}/>Créateurs<span className="admin-nav-count">{pendingCreators.length}</span></Link>
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-status"><span className="admin-status-dot"/>PostgreSQL local</div>
          <Link href="/" className="admin-site-link"><ArrowUpRight size={16}/>Voir le site</Link>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button className="admin-menu-toggle" onClick={() => setMobileMenuOpen(v => !v)} aria-label="Menu">☰</button>
          <div><span>VYBE</span><i>/</i><b>Administration</b></div>
          <div><span>{admin?.displayName}</span><button className="admin-local-badge logout-button" onClick={logout}>Se déconnecter</button></div>
        </header>
        {mobileMenuOpen && (
          <nav className="admin-mobile-nav">
            <Link href="/admin" onClick={() => setMobileMenuOpen(false)}><LayoutDashboard size={17}/>Vue d’ensemble</Link>
            <Link href="/admin/activites" onClick={() => setMobileMenuOpen(false)}><CalendarDays size={17}/>Activités</Link>
            <Link href="/admin/createurs" onClick={() => setMobileMenuOpen(false)}><Users size={17}/>Créateurs</Link>
            <Link href="/" onClick={() => setMobileMenuOpen(false)}><ArrowUpRight size={16}/>Voir le site</Link>
          </nav>
        )}

        <div className="admin-content">
          <section id="overview" className="admin-overview">
            <div className="admin-heading">
              <div>
                <div className="eyebrow">ESPACE DE GESTION</div>
                <h1>Vue d’ensemble</h1>
                <p>Suivez et gérez les activités publiées sur VYBE.</p>
              </div>
            </div>
            {error && <p className="admin-error" role="alert">{error}</p>}

            <section className="admin-panel admin-presence-panel">
              <div className="admin-panel-heading">
                <div>
                  <h2>Visiteurs en ligne</h2>
                  <p>Activité détectée dans les 2 dernières minutes · actualisation toutes les 10 secondes</p>
                </div>
                <span className="admin-presence-count"><i/>{activeVisitors}</span>
              </div>
            </section>

            <div className="admin-stat-grid">
              <article className="admin-stat-card">
                <div className="admin-stat-top"><span>Total activités</span><i className="stat-blue"><MapPin size={18}/></i></div>
                <strong>{activities.length}</strong><small>Activités enregistrées</small>
              </article>
              <article className="admin-stat-card">
                <div className="admin-stat-top"><span>En direct</span><i className="stat-green"><span className="admin-status-dot"/></i></div>
                <strong>{liveCount}</strong><small>Activités en ce moment</small>
              </article>
              <article className="admin-stat-card">
                <div className="admin-stat-top"><span>À venir</span><i className="stat-purple"><CalendarDays size={18}/></i></div>
                <strong>{upcomingCount}</strong><small>Activités programmées</small>
              </article>
              <article className="admin-stat-card">
                <div className="admin-stat-top"><span>Intéressés</span><i className="stat-orange"><Users size={18}/></i></div>
                <strong>{interestedCount}</strong><small>Total indiqué sur les activités</small>
              </article>
            </div>

            <div className="admin-insights-grid">
              <section className="admin-panel">
                <div className="admin-panel-heading"><div><h2>Activités par catégorie</h2><p>Répartition des activités enregistrées</p></div><BarChart3 size={18}/></div>
                <div className="admin-category-chart">
                  {["Party","Détente","Concert","Sport","Social","Food","Culture","Art","Bien-être","Éducation","Famille","Musique","Technologie","Shopping"].map(cat => {
                    const count = activities.filter(a => a.category === cat).length;
                    return <div key={cat} className="admin-category-row"><div><span>{cat}</span><b>{count}</b></div><div className="admin-bar-track"><i style={{width: `${count / Math.max(activities.length || 1, 1) * 100}%`}}/></div></div>;
                  })}
                </div>
              </section>
              <section className="admin-panel">
                <div className="admin-panel-heading"><div><h2>Statut des activités</h2><p>État actuel de votre catalogue</p></div><MapPin size={18}/></div>
                <div className="admin-status-summary">
                  <div className="admin-status-total"><strong>{activities.length}</strong><span>au total</span></div>
                  <div className="admin-status-track">
                    <i className="live-segment" style={{width: `${activities.length ? liveCount / activities.length * 100 : 0}%`}}/>
                    <i className="upcoming-segment" style={{width: `${activities.length ? upcomingCount / activities.length * 100 : 0}%`}}/>
                  </div>
                  <div className="admin-status-legend">
                    <span><i className="legend-live"/>En direct <b>{liveCount}</b></span>
                    <span><i className="legend-upcoming"/>À venir <b>{upcomingCount}</b></span>
                  </div>
                </div>
              </section>
            </div>

            <section className="admin-panel admin-presence-panel admin-creators-section">
              <div className="admin-panel-heading"><div><h2>Demandes créateurs en attente</h2><p>Comptes en attente d’approbation ({pendingCreators.length})</p></div><Users size={18}/></div>
              {pendingCreators.length === 0 ? (
                <p className="admin-empty">Aucune demande en attente.</p>
              ) : (
                <div className="admin-creators-list">
                  {pendingCreators.map(creator => (
                    <div key={creator.id} className="admin-creator-row">
                      <div className="admin-creator-info">
                        <b>{creator.displayName}</b>
                        <small>{creator.email} · {new Date(creator.createdAt).toLocaleDateString("fr-FR")}</small>
                      </div>
                      <div className="admin-creator-actions">
                        <button className="btn-primary" onClick={() => reviewCreator(creator.id, "APPROVED")}>Approuver</button>
                        <button className="admin-action-button danger" onClick={() => reviewCreator(creator.id, "REJECTED")}>Refuser</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </section>
        </div>
      </div>
    </main>
  );
}