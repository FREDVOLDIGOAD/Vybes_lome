"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useVisitorPresence } from "@/components-visitor-presence";
import dynamic from "next/dynamic";
const HotspotsMap = dynamic(() => import("@/components-hotspots-map"), { ssr: false, loading: () => <div className="map-loading">Chargement de la carte interactive…</div> });
import {
  ArrowUpRight, Bell, CalendarDays, Compass, Flame, MapPin,
  Menu, Plus, Search, Sparkles, Users, X, Zap, Heart, Clock3
} from "lucide-react";
import type { Activity } from "@/lib/types";

const categories = ["Tout", "Party", "Détente", "Concert", "Sport", "Social", "Food", "Culture", "Art", "Bien-être", "Éducation", "Famille", "Musique", "Technologie", "Shopping"] as const;
const categoryEmoji: Record<string, string> = {
  Tout: "✦", Party: "🎉", Détente: "🌴", Concert: "🎵", Sport: "⚽", Social: "🫂", Food: "🍜",
  Culture: "🏛️", Art: "🎨", "Bien-être": "🧘", Éducation: "📚", Famille: "👨‍👩‍👧‍👦", Musique: "🎶", Technologie: "💻", Shopping: "🛍️"
};

export default function Home() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [activitiesLoaded, setActivitiesLoaded] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("Tout");
  const [activeTab, setActiveTab] = useState<"all" | "live" | "upcoming">("all");
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const { joinedActivityIds: joined, setJoinedActivityIds: setJoined } = useVisitorPresence();
  const [toast, setToast] = useState("");
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [showMap, setShowMap] = useState(true);
  const [userPosition, setUserPosition] = useState<[number, number] | null>(null);
  const [gpsMessage, setGpsMessage] = useState("Lomé, Togo · carte des ambiances");
  const mapSpots = activities.map((a, i) => ({ ...a, lat: a.lat ?? [6.1375,6.1725,6.1901,6.1267,6.2205,6.1654][i % 6], lng: a.lng ?? [1.2228,1.2134,1.1682,1.2489,1.1902,1.1657][i % 6] }));
  useEffect(() => {
    async function syncActivities() {
      try {
        const response = await fetch("/api/activities", { cache: "no-store" });
        if (!response.ok) throw new Error("Impossible de charger les activités.");
        const data: unknown = await response.json();
        if (!Array.isArray(data)) throw new Error("Les données d’activités reçues sont invalides.");
        setActivities(data as Activity[]);
      } catch {
        // Silencieux
      } finally {
        setActivitiesLoaded(true);
      }
    }
    syncActivities();

    // Rechargement automatique toutes les 10 secondes pour garder le site en temps réel
    const interval = setInterval(syncActivities, 10000);
    window.addEventListener("focus", syncActivities);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", syncActivities);
    };
  }, []);
  function locateMe() { if (!navigator.geolocation) { setGpsMessage("GPS non disponible sur ce navigateur."); return; } setGpsMessage("Recherche de ta position…"); navigator.geolocation.getCurrentPosition(pos => { const coords: [number,number] = [pos.coords.latitude,pos.coords.longitude]; setUserPosition(coords); setGpsMessage("Position GPS détectée · spots autour de toi"); }, () => setGpsMessage("Autorise la localisation dans ton navigateur pour afficher ta position."), { enableHighAccuracy: true, timeout: 10000 }); }

  const filtered = useMemo(() => activities.filter(a => {
    const categoryOk = activeCategory === "Tout" || a.category === activeCategory;
    const tabOk = activeTab === "all" || a.status === activeTab;
    const queryOk = `${a.title} ${a.location} ${a.neighborhood} ${a.category}`.toLowerCase().includes(query.toLowerCase());
    return categoryOk && tabOk && queryOk;
  }), [activities, activeCategory, activeTab, query]);

  async function joinActivity(id: string) {
    const isJoined = joined.includes(id);
    try {
      const response = await fetch(`/api/activities/${encodeURIComponent(id)}/participation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ joined: !isJoined })
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const reason = result && typeof result === "object" && "error" in result && typeof result.error === "string"
          ? result.error
          : "Impossible d’enregistrer ta participation.";
        throw new Error(reason);
      }
      const data = result as { joined: boolean; people: number };
      setJoined(previous => data.joined ? [...new Set([...previous, id])] : previous.filter(item => item !== id));
      setActivities(previous => previous.map(activity => activity.id === id ? { ...activity, people: data.people } : activity));
      setToast(data.joined ? "Participation enregistrée." : "Tu as quitté l'activité.");
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Impossible d’enregistrer ta participation.");
    }
    window.setTimeout(() => setToast(""), 3200);
  }

  return (
    <main>
      <div className="topline"><span><Zap size={14} fill="currentColor"/> Lomé s'éveille. Trouve ton prochain moment.</span><span className="topline-right">VYBE · Lancement bientôt <ArrowUpRight size={14}/></span></div>
      <header className="nav">
        <a className="brand" href="#"><span className="brand-mark">V</span><span>VYBE<span className="brand-dot">.</span></span></a>
        <nav className="nav-links">
          <a className="nav-active" href="#explore">Explorer</a><a href="#live">En direct</a><a href="#how">Comment ça marche</a>
        </nav>
        <div className="nav-actions"><button className="icon-button" aria-label="Notifications"><Bell size={18}/></button><button className="btn-outline" onClick={() => setShowCreate(true)}>Créer une activité <Plus size={16}/></button><button className="menu-button" onClick={() => setShowMobileMenu(!showMobileMenu)}><Menu/></button></div>
      </header>
      {showMobileMenu && <div className="mobile-menu"><a href="#explore" onClick={()=>setShowMobileMenu(false)}>Explorer</a><a href="#live" onClick={()=>setShowMobileMenu(false)}>En direct</a><button onClick={()=>setShowCreate(true)}>Créer une activité</button></div>}

      <section className="hero">
        <div className="hero-glow"/>
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse-dot"/> LA VILLE, EN TEMPS RÉEL <span className="eyebrow-line"/></div>
          <h1>Tu veux sortir.<br/> <span>On te montre où.</span></h1>
          <p className="hero-sub">Découvre les endroits qui bougent, les activités autour de toi et les gens qui sont prêts à partager un bon moment.</p>
          <div className="hero-search"><Search size={20}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Une ambiance, un lieu, une activité…"/><button onClick={()=>document.getElementById("explore")?.scrollIntoView({behavior:"smooth"})}>Explorer <ArrowUpRight size={16}/></button></div>
          <div className="hero-tags"><span><MapPin size={14}/> Lomé, Togo</span><span><Users size={14}/> Activités ouvertes à tous</span><span><Sparkles size={14}/> Spontané ou programmé</span></div>
        </div>
        <div className="hero-visual">
          <div className="visual-grid"/>
          <div className="city-orb"><div className="orb-ring ring-one"/><div className="orb-ring ring-two"/><div className="orb-core"><Compass size={36}/><span>LOMÉ</span></div><div className="map-pin pin-a"><MapPin size={17}/></div><div className="map-pin pin-b"><MapPin size={17}/></div><div className="map-pin pin-c"><MapPin size={17}/></div></div>
          <div className="floating-card floating-live"><span className="live-dot"/><div><b>Ça bouge maintenant</b><small>6 activités à découvrir</small></div><ArrowUpRight size={17}/></div>
          <div className="floating-card floating-people"><div className="avatar-stack"><i>F</i><i>A</i><i>M</i><i>+</i></div><div><b>Des gens se retrouvent</b><small>Rejoins l'ambiance</small></div></div>
        </div>
      </section>

      <section className="quick-stats">
        <div><span className="stat-icon blue"><Compass size={18}/></span><div><b>Découvre</b><small>Les spots du moment</small></div></div>
        <div><span className="stat-icon purple"><Users size={18}/></span><div><b>Rencontre</b><small>Des gens qui te ressemblent</small></div></div>
        <div><span className="stat-icon orange"><Flame size={18}/></span><div><b>Rejoins</b><small>Une activité en quelques clics</small></div></div>
        <div><span className="stat-icon green"><Plus size={18}/></span><div><b>Organise</b><small>Ton propre rassemblement</small></div></div>
      </section>

      <section className="section explore-section" id="explore">
        <div className="section-heading"><div><div className="eyebrow">TON PROCHAIN MOMENT</div><h2>Ça bouge <span>où ?</span></h2><p>Les activités à découvrir autour de Lomé.</p></div><button className="text-link" onClick={()=>{setActiveCategory("Tout");setActiveTab("all");setQuery("");}}>Tout explorer <ArrowUpRight size={16}/></button></div>
        <div className="category-row">{categories.map(c=><button key={c} className={`category-chip ${activeCategory===c?"selected":""}`} onClick={()=>setActiveCategory(c)}><span>{categoryEmoji[c]}</span>{c}</button>)}</div>
        <div className="map-toolbar">
          <div><b><MapPin size={16}/> Explorer Lomé</b><small>{gpsMessage}</small></div>
          <div className="map-actions">
            <button onClick={locateMe}><Compass size={15}/> Ma position</button>
            <button className={showMap?"map-toggle-active":""} onClick={()=>setShowMap(!showMap)}>
              {showMap ? "Masquer la carte" : "Afficher la carte"}
            </button>
          </div>
        </div>

        <div className={`explore-layout ${showMap ? "with-map" : "no-map"}`}>
          <div className="explore-content">
            <div className="tabs">
              <button className={activeTab==="all"?"tab-active":""} onClick={()=>setActiveTab("all")}>Tout</button>
              <button className={activeTab==="live"?"tab-active":""} onClick={()=>setActiveTab("live")}><span className="live-dot"/> En ce moment</button>
              <button className={activeTab==="upcoming"?"tab-active":""} onClick={()=>setActiveTab("upcoming")}><CalendarDays size={15}/> À venir</button>
              <span className="result-count">{filtered.length} activités</span>
            </div>

            {filtered.length ? (
              <div className="activity-grid">
                {filtered.map(a=><ActivityCard key={a.id} activity={a} joined={joined.includes(a.id)} onJoin={()=>joinActivity(a.id)} onDetails={()=>setSelectedActivity(a)}/>)}
              </div>
            ) : activitiesLoaded ? (
              <div className="empty"><Sparkles size={28}/><h3>Aucune activité trouvée</h3><p>Change les filtres ou essaie une autre recherche.</p></div>
            ) : (
              <div className="empty"><p>Chargement des activités depuis PostgreSQL…</p></div>
            )}
          </div>

          {showMap && (
            <aside className="explore-map-side">
              <div className="side-map-sticky">
                <HotspotsMap spots={mapSpots} center={userPosition ?? [6.1375,1.2228]} userPosition={userPosition} onSelect={setSelectedActivity}/>
              </div>
            </aside>
          )}
        </div>
      </section>

      <section className="live-banner" id="live"><div className="banner-glow"/><div className="banner-icon"><Flame size={28}/></div><div className="banner-copy"><div className="eyebrow"><span className="pulse-dot"/> LE SPONTANÉ, C'EST ÇA VYBE</div><h2>Une envie. Un lieu. <span>Des gens.</span></h2><p>Tu es déjà quelque part avec tes amis ? Publie ton rassemblement et laisse les autres vous rejoindre.</p></div><button className="btn-primary" onClick={()=>setShowCreate(true)}>Créer un rassemblement <Plus size={17}/></button></section>

      <section className="section how-section" id="how"><div className="section-heading"><div><div className="eyebrow">SIMPLE COMME BONJOUR</div><h2>Le bon moment,<br/><span>en trois étapes.</span></h2></div></div><div className="steps"><div className="step"><div className="step-number">01</div><div className="step-icon"><Search/></div><h3>Découvre</h3><p>Explore les activités, les lieux et les rassemblements près de toi ou dans ta ville.</p></div><div className="step"><div className="step-number">02</div><div className="step-icon"><Users/></div><h3>Rejoins</h3><p>Choisis l'ambiance qui te plaît, regarde les infos et confirme ta participation.</p></div><div className="step"><div className="step-number">03</div><div className="step-icon"><Sparkles/></div><h3>Vis le moment</h3><p>Rencontre du monde, partage l'expérience et crée tes propres sorties.</p></div></div></section>

      <footer><a className="brand" href="#"><span className="brand-mark">V</span><span>VYBE<span className="brand-dot">.</span></span></a><p>La ville. L'ambiance. Les gens.</p><div className="footer-links"><a href="#explore">Explorer</a><a href="#how">À propos</a><a href="/confidentialite">Confidentialité</a><a href="/conditions-generales">Conditions générales</a><a href="/sitemap">Plan du site</a><a href="#contact">Contact</a></div><small>© 2026 VYBE. Lomé, Togo.</small></footer>

      {showCreate && <div className="modal-backdrop" onClick={()=>setShowCreate(false)}><div className="modal create-modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow"><span className="pulse-dot"/> FAIS BOUGER TA VILLE</div><h2 id="create-activity-title">Créer une activité</h2></div><button type="button" className="icon-button" aria-label="Fermer" onClick={()=>setShowCreate(false)}><X/></button></div><p className="modal-intro">Aucun compte nécessaire. Remplis les infos et ton activité apparaîtra immédiatement sur la carte.</p><form onSubmit={async (e) => {
  e.preventDefault();
  const formData = new FormData(e.currentTarget);
  const payload = {
    title: formData.get("title"),
    description: formData.get("description"),
    category: formData.get("category"),
    location: formData.get("location"),
    neighborhood: formData.get("neighborhood"),
    startLabel: formData.get("startLabel"),
    status: formData.get("status"),
    vibe: formData.get("vibe"),
    people: Number(formData.get("people")),
    price: formData.get("price"),
    image: formData.get("image"),
    organizer: formData.get("organizer"),
    lat: Number(formData.get("lat")),
    lng: Number(formData.get("lng"))
  };
  try {
    const response = await fetch("/api/creator/activities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error || "Impossible de créer l’activité.");
    }
    setShowCreate(false);
    const res = await fetch("/api/activities", { cache: "no-store" });
    const data = await res.json();
    if (Array.isArray(data)) setActivities(data);
    setToast("Activité créée avec succès !");
    window.setTimeout(() => setToast(""), 3200);
  } catch (err) {
    setToast(err instanceof Error ? err.message : "Erreur lors de la création.");
    window.setTimeout(() => setToast(""), 3200);
  }
}}>
  <div className="modal-head">
    <div>
      <div className="eyebrow"><span className="pulse-dot"/> FAIS BOUGER TA VILLE</div>
      <h2 id="create-activity-title">Créer une activité</h2>
    </div>
    <button type="button" className="icon-button" aria-label="Fermer" onClick={() => setShowCreate(false)}><X/></button>
  </div>
  <p className="modal-intro">Aucun compte nécessaire. Remplis les infos et ton activité apparaîtra immédiatement sur la carte.</p>
  <div className="admin-form-grid">
    <label>Catégorie<select name="category" defaultValue="Social"><option>Party</option><option>Détente</option><option>Concert</option><option>Sport</option><option>Social</option><option>Food</option><option>Culture</option><option>Art</option><option>Bien-être</option><option>Éducation</option><option>Famille</option><option>Musique</option><option>Technologie</option><option>Shopping</option></select></label>
    <label>Statut<select name="status" defaultValue="upcoming"><option value="live">En ce moment</option><option value="upcoming">À venir</option></select></label>
    <label>Lieu<input name="location" required defaultValue="" maxLength={120} placeholder="Ex: Place de l’Indépendance"/></label>
    <label>Quartier<input name="neighborhood" required defaultValue="" maxLength={80} placeholder="Ex: Boranko"/></label>
    <label>Date / heure<input name="startLabel" required defaultValue="" maxLength={80} placeholder="Ex: Samedi 14h-18h"/></label>
    <label>Organisateur<input name="organizer" required defaultValue="" maxLength={60} placeholder="Ton nom"/></label>
    <label>Ambiance<select name="vibe" defaultValue="Modérée"><option>Calme</option><option>Modérée</option><option>Animée</option><option>Très animée</option></select></label>
    <label>Participants<input name="people" type="number" min="0" step="1" required defaultValue={0}/></label>
    <label>Prix<select name="price" defaultValue="Gratuit"><option>Gratuit</option><option>Payant</option></select></label>
    <label>Latitude<input name="lat" type="number" step="any" min="-90" max="90" required defaultValue={6.1375}/></label>
    <label>Longitude<input name="lng" type="number" step="any" min="-180" max="180" required defaultValue={1.2228}/></label>
    <button type="button" className="btn-primary full gps-detect" onClick={locateMe}><Compass size={15}/> Détecter ma position GPS</button>
  </div>
  <label>URL de l’image<input name="image" type="url" required defaultValue="https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1000&q=80" maxLength={500}/></label>
  <div className="create-actions">
    <button className="btn-outline" type="button" onClick={()=>setShowCreate(false)}>Annuler</button>
    <button className="btn-primary" type="submit">Créer l’activité</button>
  </div>
</form></div></div>}
      {selectedActivity && <ActivityDetailsModal activity={selectedActivity} userPosition={userPosition} onClose={()=>setSelectedActivity(null)}/>}
      {toast && <div className="toast"><span className="toast-check">✓</span>{toast}</div>}
    </main>
  );
}

function ActivityCard({activity, joined, onJoin, onDetails}:{activity:Activity;joined:boolean;onJoin:()=>void;onDetails:()=>void}) {
  return <article className="activity-card"><div className="card-image" style={{backgroundImage:`linear-gradient(0deg,rgba(7,11,22,.72),transparent 55%),url("${activity.image}")`}}><span className={`status-pill ${activity.status==="live"?"is-live":"is-upcoming"}`}>{activity.status==="live" && <i/>}{activity.status==="live"?"En ce moment":"À venir"}</span><span className="category-overlay">{categoryEmoji[activity.category]} {activity.category}</span><button className="favorite" aria-label="Ajouter aux favoris"><Heart size={17}/></button></div><div className="card-body"><div className="card-time"><Clock3 size={14}/>{activity.startLabel}</div><h3>{activity.title}</h3><p>{activity.description}</p><div className="card-location"><MapPin size={14}/>{activity.location}<span>· {activity.neighborhood}</span></div><div className="card-meta"><span className="vibe"><span className="vibe-bars"><i/><i/><i/><i/></span>{activity.vibe}</span><span><Users size={14}/>{activity.people} intéressés</span><span className="price">{activity.price}</span></div><div className="card-footer"><span className="organizer"><span className="org-avatar">{activity.organizer.slice(0,1)}</span>{activity.organizer}</span><div className="card-actions"><button className="details-button" onClick={onDetails}>Détails</button><button className={joined?"joined-button":"join-button"} onClick={onJoin}>{joined?"✓ Tu participes":"Rejoindre"}{!joined&&<ArrowUpRight size={14}/>}</button></div></div></div></article>;
}

function ActivityDetailsModal({activity,userPosition,onClose}:{activity:Activity;userPosition:[number,number]|null;onClose:()=>void}) {
  const lat = activity.lat ?? 6.1375;
  const lng = activity.lng ?? 1.2228;
  const origin = userPosition ? `&origin=${userPosition[0]},${userPosition[1]}` : "";
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}${origin}&travelmode=driving`;

  return <div className="modal-backdrop" onClick={onClose}><section className="modal activity-details-modal" role="dialog" aria-modal="true" aria-labelledby="activity-details-title" onClick={event=>event.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">{activity.category} · {activity.status==="live"?"EN CE MOMENT":"À VENIR"}</div><h2 id="activity-details-title">{activity.title}</h2></div><button className="icon-button" aria-label="Fermer" onClick={onClose}><X/></button></div><p className="modal-intro">{activity.description}</p><div className="activity-detail-list"><div><MapPin size={16}/><span><b>{activity.location}</b><small>{activity.neighborhood} · {lat.toFixed(5)}, {lng.toFixed(5)}</small></span></div><div><Clock3 size={16}/><span><b>{activity.startLabel}</b><small>{activity.vibe} · {activity.people} intéressés</small></span></div><div><Users size={16}/><span><b>Organisé par {activity.organizer}</b><small>{activity.price}</small></span></div></div><a className="btn-primary full directions-button" href={directionsUrl} target="_blank" rel="noreferrer"><MapPin size={16}/> Obtenir l’itinéraire</a></section></div>;
}
