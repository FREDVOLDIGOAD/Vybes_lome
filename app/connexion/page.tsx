"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setRegister(new URLSearchParams(window.location.search).get("mode") === "register");
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const payload = {
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
      ...(register ? { displayName: String(form.get("displayName") ?? "") } : {})
    };
    try {
      const response = await fetch(register ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const reason = result && typeof result === "object" && "error" in result && typeof result.error === "string"
          ? result.error
          : "La demande a échoué.";
        throw new Error(reason);
      }
      if (register) {
        setMessage("Compte créé. Ta demande doit être approuvée par l’administration avant que tu puisses publier.");
        return;
      }
      const user = result as { role?: string; approvalStatus?: string };
      if (user.role === "ADMIN") router.push("/admin");
      else if (user.approvalStatus === "APPROVED") router.push("/organisateur");
      else setMessage(user.approvalStatus === "REJECTED"
        ? "Ta demande de compte créateur a été refusée. Contacte l’administration."
        : "Connexion réussie. Ton compte attend encore l’approbation de l’administration.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "La demande a échoué.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="admin-disabled">
    <Link className="brand" href="/"><span className="brand-mark">V</span><span>VYBE<span className="brand-dot">.</span></span></Link>
    <section className="modal auth-panel">
      <div className="eyebrow">ESPACE CRÉATEUR</div>
      <h1>{register ? "Créer un compte" : "Se connecter"}</h1>
      <p className="modal-intro">{register
        ? "Les comptes créateurs sont approuvés par l’administration avant toute publication. Les visiteurs n’ont pas besoin de compte."
        : "Connecte-toi pour gérer tes activités ou accéder à l’administration."}</p>
      {error && <p className="admin-error" role="alert">{error}</p>}
      {message && <p className="modal-note" role="status">{message}</p>}
      <form onSubmit={submit}>
        {register && <label>Nom affiché<input name="displayName" minLength={2} maxLength={60} autoComplete="name" required/></label>}
        <label>Adresse e-mail<input name="email" type="email" maxLength={254} autoComplete="email" required/></label>
        <label>Mot de passe<input name="password" type="password" minLength={register ? 12 : 1} maxLength={128} autoComplete={register ? "new-password" : "current-password"} required/><small>12 caractères minimum pour un compte créateur.</small></label>
        <button className="btn-primary full" disabled={busy}>{busy ? "Patiente…" : register ? "Envoyer ma demande" : "Se connecter"}</button>
      </form>
      <button className="auth-switch" onClick={() => { setRegister(!register); setError(""); setMessage(""); }}>
        {register ? "Déjà un compte ? Se connecter" : "Tu veux créer des activités ? Créer un compte"}
      </button>
    </section>
  </main>;
}
