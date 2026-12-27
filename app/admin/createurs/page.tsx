"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarDays, CheckCircle, Clock, LayoutDashboard, Users, XCircle } from "lucide-react";

type Creator = {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
  approvalStatus: "PENDING" | "APPROVED" | "REJECTED";
};

export default function CreatorsAdminPage() {
  const [authState, setAuthState] = useState<"checking" | "required" | "forbidden" | "ready" | "error">("checking");
  const [admin, setAdmin] = useState<{ displayName: string } | null>(null);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [activities, setActivities] = useState<{ length: number }>({ length: 0 });
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED">("ALL");

  async function loadCreators() {
    const response = await fetch("/api/admin/creators", { cache: "no-store" });
    if (!response.ok) throw new Error("Impossible de charger les créateurs.");
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("Liste invalide.");
    setCreators(data as Creator[]);
  }

  async function loadActivities() {
    const response = await fetch("/api/activities", { cache: "no-store" });
    if (!response.ok) throw new Error("Impossible de charger les activités.");
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("Données invalides.");
    setActivities({ length: data.length });
  }

  useEffect(() => {
    let active = true;
    async function initialize() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.status === 401) { if (active) setAuthState("required"); return; }
        if (!res.ok) throw new Error("Session invalide.");
        const user = await res.json();
        if (user.role !== "ADMIN") { if (active) setAuthState("forbidden"); return; }
        if (active) setAdmin(user);
        await Promise.all([loadCreators(), loadActivities()]);
        if (active) { setAuthState("ready"); setReady(true); }
      } catch (e) {
        if (active) { setError(e instanceof Error ? e.message : "Erreur"); setAuthState("error"); setReady(true); }
      }
    }
    void initialize();
    return () => { active = false; };
  }, []);

  async function reviewCreator(id: string, status: "APPROVED" | "REJECTED") {
    try {
      const response = await fetch(`/api/admin/creators/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approvalStatus: status })
      });
      if (!response.ok) {
        const r = await response.json();
        throw new Error(r?.error ?? "Échec de la décision.");
      }
      await loadCreators();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/");
  }

  if (authState === "checking") return <main className="admin-disabled"><p>Vérification…</p></main>;
  if (authState === "required") return <main className="admin-disabled"><h1>Accès requis</h1><p>Connecte-toi avec un compte admin.</p><Link className="btn-primary" href="/">Retour</Link></main>;
  if (authState === "forbidden") return <main className="admin-disabled"><h1>Accès réservé</h1><button className="btn-primary" onClick={logout}>Déconnexion</button></main>;
  if (authState === "error") return <main className="admin-disabled"><h1>Indisponible</h1><p role="alert">{error}</p><Link className="btn-primary" href="/">Retour</Link></main>;

  const filtered = creators.filter(c => filter === "ALL" || c.approvalStatus === filter);
  const counts = {
    ALL: creators.length,
    PENDING: creators.filter(c => c.approvalStatus === "PENDING").length,
    APPROVED: creators.filter(c => c.approvalStatus === "APPROVED").length,
    REJECTED: creators.filter(c => c.approvalStatus === "REJECTED").length,
  };

  const statusLabel = (s: string) => s === "PENDING" ? "En attente" : s === "APPROVED" ? "Approuvé" : "Refusé";
  const statusIcon = (s: string) => s === "PENDING" ? <Clock size={14}/> : s === "APPROVED" ? <CheckCircle size={14}/> : <XCircle size={14}/>;
  const statusClass = (s: string) => s === "PENDING" ? "upcoming" : s === "APPROVED" ? "live" : "danger";

  return (
    <main className="admin-dashboard">
      <aside className="admin-sidebar">
        <Link className="brand" href="/"><span className="brand-mark">V</span><span>VYBE<span className="brand-dot">.</span></span></Link>
        <div className="admin-sidebar-label">MENU PRINCIPAL</div>
        <nav className="admin-sidebar-nav">
          <Link href="/admin"><LayoutDashboard size={17}/>Vue d’ensemble</Link>
          <Link href="/admin/activites"><CalendarDays size={17}/>Activités<span className="admin-nav-count">{activities.length}</span></Link>
          <Link href="/admin/createurs" className="selected"><Users size={17}/>Créateurs<span className="admin-nav-count">{counts.PENDING}</span></Link>
        </nav>
        <div className="admin-sidebar-bottom">
          <Link href="/" className="admin-site-link"><ArrowUpRight size={16}/>Voir le site</Link>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar"><div><span>VYBE</span><i>/</i><b>Créateurs</b></div><div><span>{admin?.displayName}</span><button className="admin-local-badge logout-button" onClick={logout}>Se déconnecter</button></div></header>
        <div className="admin-content">
          <section className="admin-overview">
            <div className="admin-heading"><div><div className="eyebrow">MODÉRATION</div><h1>Créateurs</h1><p>Gère les comptes créateurs et leurs statuts d'approbation.</p></div></div>
            {error && <p className="admin-error" role="alert">{error}</p>}
            <div className="admin-filters" style={{ marginBottom: 16 }}>
              {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map(f => (
                <button key={f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>
                  {f === "ALL" ? "Tous" : f === "PENDING" ? "En attente" : f === "APPROVED" ? "Approuvés" : "Refusés"} <span>{counts[f]}</span>
                </button>
              ))}
            </div>
            {filtered.length === 0 ? (
              <p className="admin-empty">Aucun créateur dans cette catégorie.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>NOM</th><th>E-MAIL</th><th>STATUT</th><th>DATE</th><th>ACTIONS</th></tr></thead>
                  <tbody>
                    {filtered.map(c => (
                      <tr key={c.id}>
                        <td><b>{c.displayName}</b></td>
                        <td>{c.email}</td>
                        <td><span className={`admin-table-status ${statusClass(c.approvalStatus)}`}>{statusIcon(c.approvalStatus)} {statusLabel(c.approvalStatus)}</span></td>
                        <td>{new Date(c.createdAt).toLocaleDateString("fr-FR")}</td>
                        <td>
                          <div className="admin-row-actions">
                            {c.approvalStatus !== "APPROVED" && <button className="creator-approve" onClick={() => reviewCreator(c.id, "APPROVED")}>Approuver</button>}
                            {c.approvalStatus !== "REJECTED" && <button className="creator-reject" onClick={() => reviewCreator(c.id, "REJECTED")}>Refuser</button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
