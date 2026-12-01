# OpticienWebSite — vitrine premium & administration

Site vitrine haut de gamme pour un opticien : catalogue dynamique de lunettes de vue et de soleil, fiches produits éditoriales, prise de contact par WhatsApp / téléphone / formulaire, et **administration complète** permettant de tout gérer sans toucher au code.

> Pas de paiement en ligne dans cette version : la conversion se fait par contact direct avec la boutique.
> Aucune fonctionnalité d’IA, de reconnaissance faciale ou d’essayage virtuel.

## Sommaire

1. [Stack technique](#stack-technique)
2. [Fonctionnalités](#fonctionnalités)
3. [Installation locale](#installation-locale)
4. [Configuration Supabase](#configuration-supabase)
5. [Déploiement (Vercel)](#déploiement-vercel)
6. [Contenus à remplacer avant la mise en ligne](#contenus-à-remplacer-avant-la-mise-en-ligne)
7. [Architecture](#architecture)
8. [Sécurité](#sécurité)
9. [Multilingue / RTL](#multilingue--rtl)
10. [Tests réalisés](#tests-réalisés)

## Stack technique

| Domaine | Choix |
| --- | --- |
| Framework | **Next.js 16** (App Router, Server Components, Cache Components / Partial Prerendering, Server Actions) |
| Langage | TypeScript (strict) |
| UI | Tailwind CSS v4, composants style **shadcn/ui** (Radix UI), Lucide, Sonner (toasts) |
| Animations | Framer Motion (respecte `prefers-reduced-motion`) |
| Données | Supabase PostgreSQL + Row Level Security |
| Auth | Supabase Authentication (`@supabase/ssr`, cookies) |
| Fichiers | Supabase Storage (bucket public `media`) + optimisation `sharp` |
| Formulaires | React Hook Form + Zod (validation client **et** serveur) |
| Typographie | Cormorant Garamond (titres éditoriaux) + Manrope (texte / UI) |

## Fonctionnalités

### Site public (français)
- **Accueil** éditorial : hero plein écran avec parallaxe et révélation du titre, collections à la une en grille asymétrique, carrousel des meilleures ventes (swipe + flèches + barre de progression), bloc « Notre maison », marques, bannière promotionnelle, services, galerie Instagram, pied de page complet. **Toutes les sections sont éditables** (textes, images, boutons, ordre, visibilité).
- **Navigation** : transparente sur le hero puis opaque au défilement, masquée en descendant / réapparaît en remontant, méga-menus générés depuis les catégories, collections et marques, menu mobile plein écran, recherche instantanée (`⌘K` / `Ctrl+K`).
- **Catalogue** `/boutique` et `/boutique/[catégorie]` : filtres combinables (catégorie, marque, prix, forme, couleur, genre, disponibilité, nouveautés), tri (nouveautés, popularité, prix ↑/↓), recherche par nom / référence / marque (insensible aux accents), compteur, chargement progressif, puces de filtres actifs, panneau de filtres mobile.
- **Fiche produit** `/produit/[slug]` : galerie (miniatures, zoom au survol, plein écran avec swipe et clavier), coloris (avec image associée), prix / prix remisé, disponibilité, caractéristiques, schéma des dimensions, bouton **« Demander des informations »** ouvrant WhatsApp avec un message pré-rempli (nom, référence, URL), formulaire de contact, appel, produits associés.
- **Collections**, **Marques**, **À propos**, **Contact** (carte Google Maps, horaires, WhatsApp, formulaire), **FAQ**, **Confidentialité**, **Conditions générales**, pages 404 et erreur.
- **SEO** : métadonnées dynamiques, Open Graph (image générée), `sitemap.xml`, `robots.txt`, données structurées (Optician, Product, BreadcrumbList, FAQPage), URLs lisibles, images `next/image` responsives (AVIF/WebP).

### Administration `/admin`
- **Tableau de bord** : produits (total / disponibles / indisponibles), demandes (total / nouvelles), demandes récentes, produits les plus consultés et les plus demandés, activité du site sur 14 jours — uniquement des données réelles.
- **Produits** : liste filtrable et paginée, bascules rapides (publié, mis en avant, nouveauté, best-seller), changement de disponibilité, duplication, suppression ; formulaire complet (tous les champs, SEO, dimensions, coloris, collections).
- **Images** : envoi multiple (glisser-déposer), aperçu, image principale, réordonnancement, texte alternatif, suppression (le fichier est aussi supprimé du stockage). Ré-encodage serveur en WebP (2400 px max, métadonnées EXIF/GPS supprimées) ; `next/image` génère ensuite les tailles responsives.
- **Catégories**, **Marques** (logo, description, site, statut, mise en avant), **Collections** (image, produits associés, mise en avant).
- **Page d’accueil** : édition section par section.
- **Demandes de contact** : recherche, filtres par statut et par date, détail, statut (nouvelle / contactée / traitée), notes internes, actions rapides (appel, WhatsApp, e-mail), suppression.
- **Paramètres** : nom, logo, slogan, adresse, téléphone, WhatsApp, e-mail, horaires, réseaux sociaux, Google Maps, devise, langue, **couleurs du site**, SEO par défaut, contenu de la page À propos.

Toute modification invalide le cache concerné : le site public reflète immédiatement les changements.

## Installation locale

Prérequis : Node.js ≥ 20.9 et un projet Supabase (l’offre gratuite suffit).

```bash
npm install
cp .env.example .env.local   # puis renseigner les valeurs
npm run dev                  # http://localhost:3000
```

Scripts utiles :

```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm run build       # build de production
npm run start       # serveur de production
npm run create-admin -- email@exemple.com "MotDePasseSolide" "Prénom Nom"
```

### Variables d’environnement

| Variable | Rôle |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | clé publique (anon) |
| `SUPABASE_SERVICE_ROLE_KEY` | clé **serveur uniquement** (formulaire de contact, statistiques, envoi d’images). Ne jamais la préfixer par `NEXT_PUBLIC_`. |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site (SEO, sitemap, liens WhatsApp) |
| `RATE_LIMIT_SECRET` | chaîne aléatoire servant à hacher les adresses IP |
| `NEXT_PUBLIC_IMAGE_HOSTS` | (facultatif) domaines d’images supplémentaires optimisés par `next/image` |

## Configuration Supabase

1. **Créer le schéma** : exécuter `supabase/migrations/20261201000000_initial_schema.sql`
   - soit dans *SQL Editor* du tableau de bord Supabase (copier-coller),
   - soit avec la CLI : `supabase link --project-ref <ref>` puis `supabase db push`.

   Le script crée les tables (`admin_users`, `products`, `product_images`, `product_variants`, `categories`, `brands`, `collections`, `collection_products`, `contact_requests`, `homepage_sections`, `site_settings`, `analytics_events`), les index, contraintes, déclencheurs, fonctions, **politiques RLS** et le bucket de stockage `media`. Il peut être rejoué sans risque.
2. **(Facultatif) Données de démonstration** : exécuter `supabase/seed.sql` pour prévisualiser le site avec un catalogue fictif (voir ci-dessous). Un bloc *RESET* en fin de fichier permet de le supprimer.
3. **Créer le premier administrateur** :
   ```bash
   npm run create-admin -- vous@boutique.fr "MotDePasseTrèsSolide" "Votre nom"
   ```
   (ou créer l’utilisateur dans *Authentication → Users*, puis insérer son `id` et son e-mail dans la table `admin_users`).
4. Dans *Authentication → Sign In / Providers*, garder **Email** activé et **désactiver les inscriptions publiques** : seuls les comptes que vous créez existent.
5. Se connecter sur `/admin/login`, puis compléter **Paramètres** (coordonnées, WhatsApp, horaires…).

## Déploiement (Vercel)

1. Importer le dépôt dans Vercel (framework détecté automatiquement).
2. Renseigner les variables d’environnement ci-dessus (Production et Preview).
3. Déployer. Les pages publiques sont prérendues (partiellement) et servies depuis le CDN ; le contenu est recalculé après chaque modification dans l’administration.

Autres hébergeurs : `npm run build && npm run start` sur tout environnement Node.js ≥ 20.9. Les images trop lourdes sont réduites dans le navigateur avant l’envoi, pour rester sous les limites de taille des fonctions serverless (≈ 4,5 Mo sur Vercel).

## Contenus à remplacer avant la mise en ligne

Le code n’invente **ni le nom, ni l’adresse, ni le téléphone, ni les partenariats** de la boutique.

| Élément | Où | Action |
| --- | --- | --- |
| Nom de la boutique (« Votre opticien »), logo, slogan | Admin → Paramètres | Remplacer |
| Adresse, téléphone, WhatsApp, e-mail, horaires, Google Maps, réseaux sociaux | Admin → Paramètres | Renseigner (les éléments vides sont masqués ; les boutons WhatsApp n’apparaissent qu’avec un numéro, sinon le formulaire prend le relais) |
| **Marques de démonstration** (Atelier Nord, Maison Lune, Solenne, Studio Kanji, Vera Linea) | `supabase/seed.sql` | **Fictives** — supprimer (bloc RESET) et saisir les vraies marques |
| **Produits de démonstration** (12 montures) | `supabase/seed.sql` | Fictifs — supprimer et saisir le vrai catalogue |
| **Photographies temporaires** (Unsplash) : produits, collections, hero, éditorial, promo, galerie | seed + Admin → Page d’accueil | Remplacer par vos photos (envoi direct dans l’admin) |
| Textes de la page À propos | Admin → Paramètres | Personnaliser |
| Politique de confidentialité / Conditions générales | `src/app/(site)/confidentialite`, `conditions` | Textes génériques à faire relire (mentions légales propres à votre pays) |
| FAQ | `src/app/(site)/faq/page.tsx` | Ajuster selon vos services |

Hors `seed.sql` (optionnel), le schéma ne crée que des réglages vides et des textes d’accroche neutres pour la page d’accueil, tous modifiables dans l’admin.

## Architecture

```
src/
├── app/
│   ├── (site)/            pages publiques (accueil, boutique, produit, collections, marques, contact…)
│   ├── admin/
│   │   ├── login/         connexion
│   │   └── (panel)/       tableau de bord, produits, catégories, marques, collections, accueil, demandes, paramètres
│   ├── api/               search, track (statistiques), admin/upload
│   ├── sitemap.ts, robots.ts, opengraph-image.tsx
│   └── layout.tsx         polices, thème (couleurs configurables), toasts
├── components/
│   ├── ui/                primitives (Button, champs, Dialog/Sheet, SmartImage)
│   ├── site/              en-tête, menus, pied de page, animations, SEO
│   └── admin/             shell, cartes, envoi d’images, graphique d’activité
├── features/
│   ├── home/              sections de l’accueil
│   ├── catalog/           filtres, grille, carte produit, aperçu rapide, paramètres d’URL
│   ├── product/           galerie, fiche, schéma des dimensions
│   ├── contact/           formulaire, action serveur, FAQ
│   └── admin/             formulaires, tableaux, actions serveur (CRUD)
├── lib/
│   ├── supabase/          clients public (anon), serveur (cookies), service (serveur uniquement)
│   ├── data/              requêtes publiques mises en cache ("use cache" + cacheTag)
│   ├── admin/             garde d’accès, requêtes admin, enveloppe d’actions
│   ├── validation/        schémas Zod (produits, paramètres, accueil, contact)
│   ├── security.ts        IP hachée, limitation de débit, détection de robots, contrôle d’origine
│   └── seo.ts, utils.ts, image-hosts.ts
├── i18n/                  configuration des langues + dictionnaires
├── types/models.ts        types partagés
└── proxy.ts               rafraîchit la session et protège /admin (ex-« middleware »)
supabase/
├── migrations/            schéma SQL complet
└── seed.sql               données de démonstration (optionnelles)
scripts/create-admin.mjs   création d’un administrateur
```

**Cache et fraîcheur** — Les lectures publiques passent par des fonctions `"use cache"` étiquetées (`products`, `categories`, `brands`, `collections`, `homepage`, `settings`). Chaque action d’administration appelle `updateTag()` sur les étiquettes concernées : la requête suivante est recalculée avec les nouvelles données. Les parties dépendant de l’URL (filtres, slug) sont rendues dans des frontières `<Suspense>` pendant que le reste de la page est servi instantanément.

**Statistiques** — `/api/track` enregistre de façon anonyme les pages vues, consultations de fiches et clics WhatsApp / téléphone (aucun cookie, `Do Not Track` respecté, robots et requêtes d’autres origines ignorés). La fonction SQL `record_event` met à jour les compteurs `view_count` / `contact_count` utilisés pour le tri « popularité » et le tableau de bord.

**Couleurs** — Les couleurs sont des variables CSS (`--paper`, `--sand`, `--ink`, `--stone`, `--accent`, `--line`) définies dans `globals.css` et surchargeables depuis *Paramètres → Couleurs du site*.

**Catégories et genre** — Une catégorie principale par produit (ex. Lunettes de vue / de soleil, gérées dans l’admin et affichées dans le menu) ; Homme / Femme / Enfant / Unisexe sont un attribut « genre » filtrable, proposé dans chaque menu de catégorie. Les sélections transversales (Femme, Nouveautés, Solaire…) se font avec les **collections** (un produit peut appartenir à plusieurs).

## Sécurité

- **RLS** sur toutes les tables : le public ne lit que les produits publiés et les contenus actifs ; seules les personnes listées dans `admin_users` peuvent modifier (fonction `is_admin()`).
- Les demandes de contact ne sont **pas** insérables par le public : elles passent par une action serveur qui valide (Zod), contrôle l’origine, applique un **pot de miel**, un délai minimal de saisie, une **limitation de débit** en mémoire et en base (IP hachée), puis insère avec la clé de service.
- Administration protégée à trois niveaux : `proxy.ts` (redirection), vérification serveur à chaque page et action (`requireAdmin` / `assertAdmin`, jeton validé auprès de Supabase), RLS en base.
- Connexion limitée à 8 tentatives / 15 min par IP ; comptes non administrateurs refusés.
- Envoi d’images réservé aux administrateurs : type vérifié par signature binaire (JPEG/PNG/WebP/AVIF), taille limitée, ré-encodage `sharp`, noms de fichiers aléatoires.
- Aucune clé secrète côté client ; en-têtes de sécurité (`nosniff`, `Referrer-Policy`, `X-Frame-Options`, `HSTS`, `Permissions-Policy`) ; `/admin` exclu de l’indexation.

## Multilingue / RTL

Le français est la langue par défaut. `src/i18n/config.ts` déclare déjà l’arabe (`dir: "rtl"`, désactivé). Les libellés d’interface sont centralisés dans `src/i18n/dictionaries/fr.ts`, l’attribut `dir` de `<html>` est piloté par la configuration et la mise en page utilise des propriétés logiques (`ps-/pe-/ms-/me-/start/end`) pour se retourner automatiquement en RTL. Pour activer l’arabe : ajouter `dictionaries/ar.ts`, activer la langue, introduire un segment `[locale]` dans les routes et des colonnes de traduction pour les contenus.

## Tests réalisés

- `npm run typecheck`, `npm run lint`, `npm run build` : sans erreur.
- Schéma SQL appliqué deux fois sur PostgreSQL 16 ; RLS vérifiée (anonyme : lecture des contenus publiés uniquement, aucune écriture ; utilisateur connecté non admin : aucune écriture ; admin : lecture/écriture ; `record_event` réservé au serveur).
- Toutes les pages publiques servies (200), 404 sur une URL inconnue, sitemap et robots générés.
- Scénario navigateur automatisé (Playwright) de l’administration : redirection vers la connexion, refus d’un mauvais mot de passe et d’un compte non admin, création d’un produit avec image (et refus d’un faux fichier image), apparition immédiate sur le site (fiche, recherche, collection), modification du prix reflétée, dépublication, création / suppression de catégorie, marque et collection, édition du hero, changement du nom et de la devise, envoi du formulaire de contact (validation, succès, limitation de débit), traitement de la demande (statut, note, filtres, suppression), suppression du produit et de son image, déconnexion.
- Aucun débordement horizontal sur 14 pages en iPhone 13, Pixel 7, iPad, 1280 px et 1920 px ; menu mobile, panneau de filtres, galerie plein écran et mode « animations réduites » vérifiés.

> Ces tests ont tourné contre une API locale compatible Supabase (PostgreSQL + RLS). Une vérification sur votre projet Supabase réel reste recommandée une fois la configuration faite.
