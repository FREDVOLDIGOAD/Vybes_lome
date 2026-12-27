"use client";

import Link from "next/link";
import { useState } from "react";
import { Lock, Mail, Loader2, Eye, EyeOff } from "lucide-react";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password })
      });
      const data = await res.json();
      if (!res.ok) { setError(data?.error ?? "Connexion impossible."); return; }
      if (data?.role !== "ADMIN") { setError("Ce compte n'a pas les droits d'administration."); return; }
      window.location.assign("/admin");
    } catch {
      setError("Connexion impossible. Vérifie ta connexion.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-disabled">
      <div className="auth-card">
        <div className="auth-card-head">
          <div className="eyebrow">ESPACE ADMINISTRATEUR</div>
          <h1>Connexion admin</h1>
          <p>Accès réservé à l'administration VYBE.</p>
        </div>
        {error && <p className="auth-alert" role="alert">{error}</p>}
        <form onSubmit={handleSubmit} className="auth-card-form">
          <div className="auth-field">
            <label htmlFor="admin-email">E-mail</label>
            <input id="admin-email" type="email" required placeholder="admin@vybe.com" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="auth-field">
            <label htmlFor="admin-password">Mot de passe</label>
            <div style={{ position: "relative" }}>
              <input id="admin-password" type={showPassword ? "text" : "password"} required placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} style={{ paddingRight: 44 }} />
              <button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? "Masquer" : "Afficher"} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "transparent", border: 0, color: "#7d8da8", cursor: "pointer" }}>
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
          <button className="btn-primary full" type="submit" disabled={loading || !email || !password}>
            {loading ? <><Loader2 size={16} className="spin" /> Connexion…</> : "Se connecter"}
          </button>
        </form>
        <div className="auth-foot">
          <Link href="/" className="auth-back">← Retour au site</Link>
        </div>
      </div>
    </main>
  );
}