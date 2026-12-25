"use client";
import { useEffect, useState } from "react";
import { ShieldCheck, X } from "lucide-react";

const COOKIE_KEY = "vybe_cookies_accepted";

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      const accepted = localStorage.getItem(COOKIE_KEY);
      setShow(!accepted);
    } catch {
      setShow(true);
    }
  }, []);

  function accept() {
    try {
      localStorage.setItem(COOKIE_KEY, "accepted");
    } catch {
      // LocalStorage indisponible, on ne bloque pas
    }
    setShow(false);
  }

  function decline() {
    try {
      localStorage.setItem(COOKIE_KEY, "declined");
    } catch {
      // LocalStorage indisponible, on ne bloque pas
    }
    setShow(false);
  }

  if (!show) return null;

  return (
    <div
      className="cookie-banner"
      role="dialog"
      aria-label="Gestion des cookies"
      aria-live="polite"
    >
      <div className="cookie-content">
        <ShieldCheck size={20} />
        <div>
          <strong>VYBE utilise des cookies</strong>
          <p>
            Utiles pour le bon fonctionnement du site, l'authentification sécurisée et le
            suivi anonyme de présence. Aucune donnée personnelle sensible n'est transmise sans
            votre accord.
          </p>
        </div>
      </div>
      <div className="cookie-actions">
        <button className="cookie-btn" onClick={accept}>Accepter</button>
        <button className="cookie-btn ghost" onClick={decline}>Refuser</button>
        <a href="/confidentialite" className="cookie-link">En savoir plus</a>
        <button className="cookie-close" onClick={decline} aria-label="Fermer">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
