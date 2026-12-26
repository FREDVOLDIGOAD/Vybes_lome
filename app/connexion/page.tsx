"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function ConnexionPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result?.error ?? "Connexion impossible.");
      }
      window.location.assign(result?.role === "ADMIN" ? "/admin" : "/organisateur");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Connexion impossible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-disabled">
      <h1>Connexion</h1>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxWidth: 360, margin: "1rem auto" }}>
        <label>E-mail<input name="email" type="email" required /></label>
        <label>Mot de passe<input name="password" type="password" required minLength={12} /></label>
        {error && <p role="alert" className="admin-error">{error}</p>}
        <button className="btn-primary" type="submit" disabled={loading}>{loading ? "Connexion…" : "Se connecter"}</button>
      </form>
      <p>Pas encore de compte ? <Link href="/inscription">S'inscrire</Link></p>
      <p><Link href="/">Retour au site</Link></p>
    </main>
  );
}
