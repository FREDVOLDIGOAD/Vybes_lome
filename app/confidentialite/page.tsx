export default function PrivacyPage() {
  return (
    <main style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)", padding: "40px 7.5%" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <a href="/" style={{ color: "#65aaff", fontSize: "12px", textDecoration: "none", display: "inline-block", marginBottom: "24px" }}>← Retour à l'accueil</a>
        <div className="eyebrow" style={{ marginBottom: "10px" }}><span className="pulse-dot"/> TRANSPARENCE & SÉCURITÉ</div>
        <h1 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "36px", marginBottom: "20px" }}>Politique de Confidentialité</h1>
        <p style={{ color: "#8c9ab5", lineHeight: "1.7", marginBottom: "20px" }}>
          Dernière mise à jour : 26 décembre 2026
        </p>
        <div style={{ display: "grid", gap: "24px", color: "#b8c5db", lineHeight: "1.7", fontSize: "14px" }}>
          <section>
            <h2 style={{ color: "#e4ecfa", fontSize: "20px", marginBottom: "10px" }}>1. Introduction</h2>
            <p>Bienvenue sur VYBE Lomé. La protection de vos données personnelles est une priorité absolue pour nous. Cette politique de confidentialité explique comment nous collectons, utilisons et protégeons vos informations lorsque vous utilisez notre plateforme.</p>
          </section>
          <section>
            <h2 style={{ color: "#e4ecfa", fontSize: "20px", marginBottom: "10px" }}>2. Données collectées</h2>
            <p>VYBE fonctionne sans création obligatoire de compte pour les visiteurs. Nous collectons uniquement :</p>
            <ul style={{ paddingLeft: "20px", marginTop: "8px", display: "grid", gap: "6px" }}>
              <li>Les informations que vous fournissez volontairement lors de la création d’une activité (nom d’organisateur, lieu, description).</li>
              <li>Les données de géolocalisation GPS uniquement si vous activez explicitement la fonction sur votre appareil (ces données ne sont pas stockées sur nos serveurs et restent sur votre navigateur).</li>
              <li>Les témoins de connexion (cookies) techniques nécessaires au fonctionnement du site et au suivi de présence anonyme.</li>
            </ul>
          </section>
          <section>
            <h2 style={{ color: "#e4ecfa", fontSize: "20px", marginBottom: "10px" }}>3. Utilisation des données</h2>
            <p>Les données collectées servent exclusivement à :</p>
            <ul style={{ paddingLeft: "20px", marginTop: "8px", display: "grid", gap: "6px" }}>
              <li>Afficher les activités et les lieux chauds en temps réel sur la carte.</li>
              <li>Permettre aux participants de manifester leur intérêt pour un événement.</li>
              <li>Améliorer l'expérience utilisateur et sécuriser la plateforme contre les abus.</li>
            </ul>
          </section>
          <section>
            <h2 style={{ color: "#e4ecfa", fontSize: "20px", marginBottom: "10px" }}>4. Sécurité et Clés Secrètes</h2>
            <p>Toutes nos clés secrètes d'API, chaînes de connexion à la base de données PostgreSQL et identifiants administrateur sont strictement stockés côté serveur (variables d'environnement sécurisées) et ne sont **jamais** exposés dans le code source frontal (frontend).</p>
          </section>
          <section>
            <h2 style={{ color: "#e4ecfa", fontSize: "20px", marginBottom: "10px" }}>5. Vos Droits</h2>
            <p>Conformément aux réglementations en vigueur, vous disposez d’un droit d’accès, de rectification et de suppression des données vous concernant. Pour toute demande, vous pouvez contacter notre équipe support.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
