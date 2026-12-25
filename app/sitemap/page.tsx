export default function SitemapPage() {
  const baseUrl = "https://vybelome.com";

  const links = [
    { title: "Accueil & Carte interactive", url: `${baseUrl}/`, desc: "Découvre les activités et spots en direct à Lomé." },
    { title: "Tableau de bord Administrateur", url: `${baseUrl}/admin`, desc: "Espace de gestion et statistiques des activités." },
    { title: "Espace Organisateur", url: `${baseUrl}/organisateur`, desc: "Création et gestion des rassemblements." },
    { title: "Politique de Confidentialité", url: `${baseUrl}/confidentialite`, desc: "Informations sur le traitement des données et la vie privée." },
    { title: "Conditions Générales d’Utilisation (CGU)", url: `${baseUrl}/conditions-generales`, desc: "Règles d'utilisation de la plateforme VYBE." },
  ];

  return (
    <main style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)", padding: "40px 7.5%" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <a href="/" style={{ color: "#65aaff", fontSize: "12px", textDecoration: "none", display: "inline-block", marginBottom: "24px" }}>← Retour à l’accueil</a>
        <div className="eyebrow" style={{ marginBottom: "10px" }}><span className="pulse-dot"/> NAVIGATION GLOBALE</div>
        <h1 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "36px", marginBottom: "12px" }}>Plan du site (Sitemap)</h1>
        <p style={{ color: "#8c9ab5", lineHeight: "1.7", marginBottom: "30px" }}>
          Retrouvez l’ensemble des pages et rubriques accessibles sur VYBE Lomé.
        </p>
        <div style={{ display: "grid", gap: "16px" }}>
          {links.map((link, idx) => (
            <div key={idx} style={{ padding: "18px 20px", background: "#0d1423", border: "1px solid rgba(158,180,220,.13)", borderRadius: "12px" }}>
              <a href={link.url} style={{ fontSize: "16px", fontWeight: "600", color: "#65aaff", textDecoration: "none", display: "block", marginBottom: "6px" }}>
                {link.title} ↗
              </a>
              <p style={{ margin: 0, color: "#8492ab", fontSize: "12px" }}>{link.desc}</p>
              <small style={{ color: "#56657e", fontSize: "10px", marginTop: "6px", display: "block" }}>{link.url}</small>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
