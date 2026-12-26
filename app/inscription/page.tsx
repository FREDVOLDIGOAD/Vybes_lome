"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function InscriptionPage() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const displayName = String(form.get("displayName") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, email, password })
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result?.error ?? "Inscription impossible.");
      }
      setSuccess("Compte créé. En attente d'approbation par l'administration.");
      event.currentTarget.reset();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Inscription impossible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-disabled">
      <h1>Inscription créateur</h1>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxWidth: 360, margin: "1rem auto" }}>
        <label>Nom<input name="displayName" type="text" required minLength={2} maxLength={60} /></label>
        <label>E-mail<input name="email" type="email" required /></label>
        <label>Mot de passe<input name="password" type="password" required minLength={12} maxLength={128} /></label>
        {error && <p role="alert" className="admin-error">{error}</p>}
        {success && <p role="status" className="modal-note">{success}</p>}
        <button className="btn-primary" type="submit" disabled={loading}>{loading ? "Inscription…" : "Créer mon compte"}</button>
      </form>
      <p>Déjà un compte ? <Link href="/connexion">Se connecter</Link></p>
      <p><Link href="/">Retour au site</Link></p>
    </main>
  );
}
