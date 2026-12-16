# Konekt

Matchmaking B2B pour événements (rencontres d'affaires, speed meetings). Produit NexusAI, en marque blanche.
Prototype de démonstration pour la CCI de Saint-Martin : tous les écrans sont présents, les données sont fictives.

## Landing page

La page d'accueil (`/`) présente Konekt à la CCI et donne aux participants le QR code / lien d'installation de l'app. Code : `src/components/landing/landing.tsx`.

**Site complet en ligne (GitHub Pages)** : https://agencyoverseas.github.io/konekt/ : landing, app participant (`/e/...`), admin (`/admin`) et démo (`/demo`), tous reliés. Le QR code de la landing ouvre l'app à cette adresse.
Il est publié automatiquement à chaque push sur `main` par `.github/workflows/pages.yml` (prérequis une seule fois : Settings > Pages > Source = « GitHub Actions »). En local : `npm run build:pages` produit le dossier `out/`.
Limites de l'export statique : pas de serveur, donc l'envoi réel des emails reste en mode démo, et les données vivent dans le navigateur de chaque visiteur.

Copie de la landing seule, ouvrable sans rien installer : [`landing-static/index.html`](landing-static/index.html) (FR) et [`landing-static/en.html`](landing-static/en.html) (EN).

<p><img src="docs/landing/landing-fr-page-desktop.jpg" width="640" alt="Landing Konekt, ordinateur"> <img src="docs/landing/landing-fr-mobile.jpg" width="220" alt="Landing Konekt, mobile"></p>

## Lancer en local

```bash
npm install
npm run dev
# http://localhost:3000
```

Sans aucune variable d'environnement, tout tourne en **mode démo** : les données vivent dans le navigateur (localStorage).
« Réinitialiser la démo » sur la page d'accueil remet les données de départ.

## Ce qu'il y a dedans

| Côté | Écrans |
| --- | --- |
| Participant (`/e/[slug]`) | accueil de l'événement (cible du QR code), connexion par lien magique, profil (cherche / propose, partage des coordonnées), questionnaire du thème, sélection à swiper avec score % et raisons, écran « C'est un match », matchs + contacts, programme (heure + table) + badge QR, bilan + sondage |
| Admin (`/admin`) | liste des événements, création depuis un modèle, aperçu + QR, check-in en direct (scan caméra, recherche, simulation), planning auto, statistiques, participants, éditeur de questionnaire, email récap, réglages (nb et durée des RDV, tables), marque blanche, rapport PDF, affiche QR |

Deux événements de démo : « Rencontres d'affaires » (en cours, 48 inscrits, 35 présents) et « IA & numérique » (inscriptions ouvertes).
Le sélecteur « Vue » en haut de l'admin bascule entre super-admin NexusAI et admin CCI.

## Comment ça marche

- **Score de compatibilité** (`src/lib/matching.ts`) : 60 % complémentarité besoin/offre dans les deux sens + 40 % points communs (réponses au questionnaire, même secteur). Les raisons affichées sont les éléments qui font monter le score.
- **Match** : like mutuel. Les profils fictifs « répondent » selon leur compatibilité avec toi.
- **Planning** (`buildSchedule`) : matchs triés du plus compatible au moins compatible, placés dans le premier créneau où les deux sont libres et où il reste une table, dans la limite du nombre de RDV par personne. Pendant l'événement, seuls les présents sont planifiés.
- **Marque blanche** : la couleur du client devient la variable CSS `--brand`; la couleur du texte posé dessus (noir ou blanc) est calculée pour le contraste.
- **Design** : famille `swiss-data` de la NexusAI Design Library (grille stricte, une seule police Schibsted Grotesk, un seul bleu fonctionnel = couleur client).

## Brancher les vrais services

Copie `.env.example` en `.env.local` et remplis :

- **Supabase** : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Le lien magique part alors pour de vrai. Le schéma cible (tables + règles RLS) est dans `supabase/migrations/0001_init.sql`.
- **Resend** : `RESEND_API_KEY`, `EMAIL_FROM` (domaine vérifié chez Resend) et `KONEKT_ADMIN_TOKEN` (protège `/api/emails`).

## Ce qui reste pour la V1

- Remplacer le store local (`src/lib/store.tsx`) par des appels Supabase, action par action.
- Rôles admin via Supabase Auth + RLS (le sélecteur « Vue » disparaît).
- Upload du logo client (bucket Storage), compteur live via Supabase Realtime.
- Questions ouvertes analysées par IA (V2).
