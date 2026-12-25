export default function TermsPage() {
  return (
    <main style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)", padding: "40px 7.5%" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <a href="/" style={{ color: "#65aaff", fontSize: "12px", textDecoration: "none", display: "inline-block", marginBottom: "24px" }}>← Retour à l’accueil</a>
        <div className="eyebrow" style={{ marginBottom: "10px" }}><span className="pulse-dot"/> ENGAGEMENTS & LIEUX COMMUNS</div>
        <h1 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "36px", marginBottom: "20px" }}>Conditions Générales d’Utilisation (CGU)</h1>
        <p style={{ color: "#8c9ab5", lineHeight: "1.7", marginBottom: "20px" }}>
          Dernière mise à jour : 26 décembre 2026
        </p>
        <div style={{ display: "grid", gap: "24px", color: "#b8c5db", lineHeight: "1.7", fontSize: "14px" }}>
          <section>
            <h2 style={{ color: "#e4ecfa", fontSize: "20px", marginBottom: "10px" }}>1. Objet des présentes CGU</h2>
            <p>En créant ou en participant à une activité sur VYBE Lomé, vous acceptez de respecter les présentes Conditions Générales d’Utilisation (CGU). VYBÉ agit comme une plateforme d’information et de mise en relation de rassemblements et d’événements dans la ville de Lomé et sa périphérie.</p>
          </section>
          <section>
            <h2 style={{ color: "#e4ecfa", fontSize: "20px", marginBottom: "10px" }}>2. Fonctionnement de la plateforme</h2>
            <p>VYBE permet à n’importe quel utilisateur de créer et publier une activité sans obliger à créer de compte. Les informations publiées doivent être exactes et légales. L’organisation et l’organisation des événements relèvent du seul et unique organisateur qui crée le rassemblement.</p>
          </section>
          <section>
            <h2 style={{ color: "#e4ecfa", fontSize: "20px", marginBottom: "10px" }}>3. Responsabilité des organisateurs</h2>
            <p>L’organisateur qui publie une activité demeure responsable du contenu, de la sécurité physique, des conditions de participation et de l’adéquation des personnes invitées. VYBE ne garantit pas ni la présence de tous les participants ni la conformité aux règlementations locales, sans préjudice de sa responsabilité pour un abus manifeste.</p>
          </section>
          <section>
            <h2 style={{ color: "#e4ecfa", fontSize: "20px", marginBottom: "10px" }}>4. Prohibé de</h2>
            <p>Il est interdit de publier des activités contenant des contenus illégaux, discriminatoires, proposant de la contrebande, des services d’argent non autorisés, ou des données personnelles de tiers sans leur consentement explicite. VYBE se réserve le droit de supprimer immédiatement toute annonce contraire à ces règles.</p>
          </section>
          <section>
            <h2 style={{ color: "#e4ecfa", fontSize: "20px", marginBottom: "10px" }}>5. HTTPS et Sécurité</h2>
            <p>L’accès à VYBE est imposé en HTTPS et se fait de manière sécurisée (certificats TLS, base de données chiffrée côté serveur, variables d’environnement protégées). Aucun mot de passe ou clé secrète n’est jamais transmis dans le code visible par le navigateur.</p>
          </section>
          <section>
            <h2 style={{ color: "#e4ecfa", fontSize: "20px", marginBottom: "10px" }}>6. Modification</h2>
            <p>VYBE peut modifier ces CGU à tout moment pour refléter les évolutions légales ou fonctionnelles. La version en vigueur est celle consultée sur cette page.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
