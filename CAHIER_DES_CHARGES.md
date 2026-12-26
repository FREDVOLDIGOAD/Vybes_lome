# Cahier des charges — VYBE Lomé

**Plateforme de découverte d'activités à Lomé — MVP web, v0.1 (26/12/2026)**

---

## 1. Contexte et objectif

VYBE est une application web qui permet à des habitants et visiteurs de Lomé de découvrir des activités (soirées, concerts, sport, food, social…) et de participer sans créer de compte. Les organisateurs doivent disposer d'un compte validé par un administrateur avant de publier. La promesse : « La ville. L'ambiance. Les gens. »

La version actuelle est un MVP en développement, **non publié**, avec 6 activités de démonstration et une base PostgreSQL locale.

## 2. Acteurs et rôles

| Acteur | Rôle attendu | État actuel |
|---|---|---|
| Visiteur anonyme | Découvrir, filtrer, participer, obtenir un itinéraire | Fonctionnel |
| Créateur (organisateur) | Compte approuvé, publier et gérer ses activités | Partiel — flux non opérationnel |
| Administrateur | Gérer le catalogue, approuver/refuser les créateurs, suivre la présence | Fonctionnel (sans gestion des créateurs) |
| Système | Sessions anonymes, présence, limites de tentative | Fonctionnel |

> **Incohérence importante** : l'inscription crée un compte avec le rôle `ADMIN` par défaut (schéma Prisma) et sans champ d'approbation. Tout compte inscrit devient administrateur. Le flux « créateur en attente d'approbation » n'existe pas dans la base (pas de `approvalStatus`, pas de rôle `CREATOR` assigné).

## 3. Périmètre

**Inclus :** site public (accueil, carte, liste, filtres, fiches, participation), comptes administrateur, espace créateur, pages légales, bandeau de cookies, administration des activités, suivi de présence.

**Exclu de la v1 :** paiement, messagerie, notifications push, upload d'images (URL uniquement), application mobile native, vérification d'e-mail, réinitialisation de mot de passe, signalement/modération de contenus.

## 4. Exigences fonctionnelles

### 4.1 Visiteur (public)

- **F1 — Carte interactive** : Leaflet + OpenStreetMap, points de chaleur dont le rayon et la couleur dépendent du nombre d'intéressés (vert / orange / rouge), clic → fiche. Position GPS optionnelle via bouton « Ma position » ; marqueur utilisateur ; lien vers l'itinéraire Google Maps. La carte peut être masquée sur mobile.
- **F2 — Catalogue filtrable** : onglets Tout / En ce moment / À venir, 14 catégories, recherche texte (titre, lieu, quartier, catégorie), compteur de résultats.
- **F3 — Fiche activité** : titre, description, catégorie, lieu, quartier, date/heure, ambiance, prix, organisateur, nombre d'intéressés, coordonnées.
- **F4 — Participation anonyme** : un cookie visiteur (1 an, token HMAC) permet de rejoindre/quitter une activité sans compte ; un enregistrement unique par visiteur et par activité ; le compteur est mis à jour (nombre saisi + participations). Rejoindre et quitter doivent être idempotents.
- **F5 — Création publique d'activité** : formulaire sans compte, avec coordonnées GPS ou détection automatique, URL d'image. **À cadrer** : soit elle exige un compte créateur approuvé, soit elle est soumise à validation admin. Aujourd'hui elle publie immédiatement, sans authentification.
- **F6 — Fraîcheur et notifications** : rafraîchissement des activités toutes les 10 s et au focus ; toast + liste de notifications (max 10) lorsqu'une nouvelle activité apparaît ; toast de confirmation pour une participation (3,2 s).
- **F7 — Expérience** : design responsive (mobile menu, carte pleine largeur), thème sombre, textes en français, accessibilité de base (`aria`, libellés).

### 4.2 Comptes et créateur

- **F8 — Authentification** : inscription (nom 2–60 caractères, e-mail valide, mot de passe 12–128), connexion, déconnexion. Session cookie `vybe_session` de 7 jours, `HttpOnly`, `SameSite=Lax`, `Secure` en production ; mots de passe hachés avec `scrypt` (sel aléatoire, comparaison à temps constant).
- **F9 — Rôle et approbation** : inscription → compte `CREATOR` en attente ; l'administrateur approuve ou refuse ; l'espace créateur n'est accessible qu'aux comptes approuvés ; refus → message clair. **À implémenter** (non présent aujourd'hui).
- **F10 — Espace créateur** : créer une activité (titre, description, catégorie, statut, lieu, quartier, date, ambiance, prix, coordonnées, image), consulter ses activités et le nombre d'intéressés. **À compléter** : modifier/supprimer ses propres activités.
- **F11 — Connexion** : page `/connexion` **manquante** (liens et README y renvoient). À créer.

### 4.3 Administrateur

- **F12 — Tableau de bord** : total d'activités, en direct, à venir, total d'intéressés, répartition par catégorie, répartition statut, nombre de visiteurs en ligne (actifs si vus dans les 2 dernières minutes, actualisation toutes les 10 s).
- **F13 — Catalogue** : ajouter, modifier, supprimer des activités ; recherche et filtres par statut ; validation des champs côté serveur (longueurs, coordonnées, URL d'image HTTP/HTTPS, valeurs énumérées).
- **F14 — Modération des créateurs** : liste des demandes en attente, décision approuver/refuser. **À implémenter** (`/api/admin/creators` renvoie aujourd'hui un tableau vide, `[id]` renvoie 410 « fonctionnalité supprimée »).
- **F15 — Sécurité** : accès admin par session et rôle, vérification d'origine des requêtes mutantes, limites de tentatives (connexion 10/15 min par IP+e-mail, inscription 5/h par IP+e-mail), en-têtes de sécurité, redirection HTTPS en production, secret `AUTH_SECRET` ≥ 32 octets en production.

### 4.4 Technique / présence

- **F16 — Présence visiteurs** : heartbeat POST toutes les 30 s ; session active 2 minutes ; nettoyage périodique des sessions obsolètes ; compteur anonyme (navigateurs, pas personnes).
- **F17 — Temps quasi réel** : polling (10 s catalogue, 30 s présence, 10 s tableau admin) ; pas de WebSocket/temps réel bidirectionnel dans l'actuel.

## 5. Exigences non fonctionnelles

- **Performance** : chargement rapide, carte chargée de façon différée (SSR désactivé), pas de blocage par le polling ; capacité cible : plusieurs milliers de visites/jour et des milliers d'activités sans refactor.
- **Sécurité** : validation et échappement côté serveur, requêtes paramétrées Prisma (aucun SQL dynamique), secrets dans des variables d'environnement, PostgreSQL jamais exposé, cookies sécurisés, HTTPS, anti-clickjacking (`X-Frame-Options: DENY`), pas de stockage de secrets dans le code.
- **Compatibilité** : navigateurs récents desktop/mobile, téléphones, Leaflet/OSM, pas de dépendance lourde inutile.
- **Accessibilité** : contrastes, labels de formulaires, navigation clavier et focus (partiel aujourd'hui).
- **Maintenabilité** : TypeScript, séparation `app/` (UI/API), `backend/` (Prisma, auth, règles), migrations versionnées, seed, README d'installation.
- **Données/contenu** : français, coordonnées de Lomé, mentions légales (confidentialité, CGU), pas de sitemap à ce stade (retiré), en-têtes `no-store` sur les données dynamiques.
- **Disponibilité** : pas de sauvegarde/restauration documentée pour l'instant ; à prévoir avant production.

## 6. Modèle de données

- **users** : id, e-mail unique, hash de mot de passe, nom, rôle (défaut `ADMIN`), dates. *À enrichir* : rôle `CREATOR`, statut d'approbation, dates de décision, administrateur décisionnaire.
- **activities** : id, titre (≤100), description (≤1000), catégorie (14 valeurs), lieu (≤120), quartier (≤80), libellé de date/heure (≤80), statut (`live`/`upcoming`), ambiance (4 valeurs), prix (gratuit/payant), nombre d'intéressés déclarés, image URL (≤500, HTTP/HTTPS), organisateur (≤60), lat/lng optionnels (−90/90, −180/180), dates de création/mise à jour. Index `(status, startAt)` et `category`.
- **participations** : id, activité, hash visiteur, date ; unique `(activité, visiteur)`, suppression en cascade avec l'activité.
- **visitor_sessions** : hash de token (clé), création, dernière vue ; index sur la dernière vue.
- **auth_rate_limits** : clé, tentatives, début de fenêtre.

Règle de décompte : `people` (déclaré par l'organisateur) + nombre de participations distinctes.

## 7. Architecture et déploiement

Next.js 15 (App Router, React 19, TypeScript), API Routes, middleware (HTTPS, en-têtes), Prisma + PostgreSQL, scrypt, cookies signés HMAC-SHA256, Leaflet côté client (chargé dynamiquement). Variables : `DATABASE_URL`, `SHADOW_DATABASE_URL`, `AUTH_SECRET` (et les clés Firebase, non utilisées — code legacy à supprimer). Migrations Prisma, seed, script de création du premier administrateur. Mise en ligne : hébergeur + PostgreSQL distant, `AUTH_SECRET`, `migrate deploy`, build de production ; ne pas publier `backend/.env`.

## 8. Parcours principaux

1. **Visiteur** : accueil → carte/liste → filtre → fiche → rejoindre → confirmation → itinéraire.
2. **Créateur** : inscription → connexion → approbation admin → espace → créer une activité → suivre les intéressés.
3. **Administrateur** : connexion → tableau de bord → approuver/refuser les créateurs → gérer les activités → suivre la présence.

## 9. Contenu

Ton jeune et urbain, français, vocabulaire local (quartiers, lieux de Lomé). Textes types : accueil, bandeau « LE SPONTANÉ, C'EST ÇA VYBE », trois étapes (Découvre / Rejoins / Vis le moment), mentions légales, contact téléphonique `+228 90 35 35 62`. 6 activités de démo avec images Unsplash et coordonnées autour de Lomé (≈6,12–6,22 lat, 1,16–1,25 long).

## 10. Critères d'acceptation (recette)

- Une participation est persistante et idempotente (rejoindre deux fois = une seule entrée ; quitter supprime).
- Les filtres, l'onglet « En ce moment / À venir » et la recherche renvoient le résultat attendu.
- Un non-admin ne peut pas appeler les routes admin (401/403) ; une requête d'origine externe est refusée (403).
- La connexion échoue au-delà de la limite (429) et les messages d'erreur sont clairs.
- En production : HTTPS forcé, cookies `Secure`+`HttpOnly`, `AUTH_SECRET` obligatoire.
- Le compte créateur approuvé accède à son espace ; un compte en attente ou refusé, non.
- L'admin voit le bon nombre de visiteurs en ligne et peut CRUD une activité, visible immédiatement sur le site.

## 11. Écarts et risques avant mise en ligne

1. **Critique** : l'inscription crée un `ADMIN` par défaut → n'importe qui peut s'inscrire et devenir administrateur. Il faut un rôle par défaut non privilégié et une dérogation explicite pour le premier admin.
2. **Critique** : la création d'activité via `/api/creator/activities` est publique et sans validation → risque de spam/abus. À sécuriser ou à retirer du formulaire public.
3. **Majeur** : le flux créateur (rôle `CREATOR`, approbation) n'est pas implémenté ; `/connexion` n'existe pas.
4. **Majeur** : code Firebase/Firestore obsolète et inutilisé (base réelle = PostgreSQL) ; endpoints admin créateurs obsolètes.
5. **Mineur** : pas de vérification e-mail ni de réinitialisation ; pas de révocation serveur des sessions (la déconnexion efface seulement le cookie) ; CSP minimale (juste `upgrade-insecure-requests`) ; pas de sauvegarde ; pas de tests automatisés.

## 12. Phases proposées

- **Phase 1 — Stabilité/sécurité** : corriger le rôle par défaut, sécuriser ou retirer la création publique, créer `/connexion` et `/inscription`, nettoyer le code legacy.
- **Phase 2 — Workflow créateur** : modèle approbation, espace créateur complet (CRUD), modération admin.
- **Phase 3 — Conformité/expansion** : vérification e-mail, réinitialisation, uploads d'images, sauvegardes, tests, puis mise en ligne.

## 13. Points à trancher

- La création publique sans compte doit-elle rester (avec modération) ou disparaître ?
- Comment attribuer le premier administrateur (script existant) et quel rôle par défaut ?
- Faut-il une vraie vérification d'e-mail dès le MVP ou plus tard ?
- Cible : web responsive seulement, ou PWA/app native ?
- Volume et hébergeur attendus, et date de mise en ligne ?
