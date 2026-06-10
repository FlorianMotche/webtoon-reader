# Webtoon Reader

Application web et mobile pour la lecture de **Webtoons, Mangas et Bandes Dessinees**, avec
gestion de bibliotheque locale et synchronisation cloud.

Ce depot est un **monorepo** ([Turborepo](https://turbo.build/) + npm workspaces).

## Structure

```
webtoon-reader/
├── apps/
│   ├── web/      # Application Next.js 14 (App Router) — lecteur web + PWA
│   ├── api/      # Backend NestJS + Prisma (PostgreSQL) — sync & auth
│   └── mobile/   # Application Expo / React Native (iOS + Android)
├── packages/
│   ├── shared/   # Types TypeScript, constantes, utilitaires partages
│   └── ui/       # Design system (composants React partages, theme dark)
├── turbo.json
├── tsconfig.base.json
└── package.json  # workspaces
```

## Etat d'avancement

Le projet est construit par phases.

### Phase 1 — Fondations + lecteur local (cette phase)

- [x] Structure monorepo Turborepo + TypeScript
- [x] `packages/shared` : types, constantes, utilitaires (tri des pages, formatage)
- [x] `packages/ui` : design system (theme dark, `CardSeries`, `LibraryGrid`, `ReaderView`...)
- [x] `apps/web` (Next.js) :
  - [x] Import local de fichiers **ZIP** ou d'images (parsing, extraction, tri des pages)
  - [x] Creation automatique des series / chapitres a partir de l'import
  - [x] Lecteur : mode **Scroll** (Webtoon) et **Page par Page**
  - [x] Prechargement des images, sauvegarde de la position via **IndexedDB**
  - [x] Bibliotheque (grille / liste, tri par titre, date, derniere lecture)
- [x] `apps/api` (NestJS) : squelette + `schema.prisma` (User, Library, Series, Chapter, Page, SyncLog)
- [x] `apps/mobile` (Expo) : squelette

### Phases suivantes (a venir)

- [ ] API de synchronisation bidirectionnelle (WebSockets / SSE) + resolution de conflits
- [ ] Authentification (NextAuth web, JWT + refresh tokens mobile, bcrypt)
- [ ] Upload cloud S3 (presigned URLs), compression d'images, partage public
- [ ] Ecrans mobiles complets (lecteur RN, AsyncStorage)
- [ ] CI/CD GitHub Actions (lint, tests, build) + deploiement (Vercel / Railway / Expo EAS)

## Prerequis

- Node.js >= 20
- npm >= 10
- (Backend) PostgreSQL 14+ pour les phases ulterieures

## Demarrage rapide

```bash
npm install          # installe toutes les dependances du monorepo
npm run dev          # lance les apps en mode dev (turbo)
npm run lint         # lint
npm run typecheck    # verification de types
npm run build        # build de toutes les apps/packages
```

Pour lancer uniquement l'app web :

```bash
npm run dev --workspace=@webtoon/web
# puis ouvrir http://localhost:3000
```

## Design system

Mode sombre par defaut. Palette principale :

| Role               | Couleur   |
| ------------------ | --------- |
| Fond (surface)     | `#121212` |
| Cartes             | `#1E1E1E` |
| Texte principal    | `#E0E0E0` |
| Texte secondaire   | `#A0A0A0` |
| Accent (primary)   | `#BB86FC` |
| Accent (secondary) | `#03DAC6` |

Voir [`packages/ui`](./packages/ui) et [`packages/shared`](./packages/shared).
