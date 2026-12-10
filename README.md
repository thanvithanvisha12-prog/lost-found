# The Lost & Found Detective

**Find. Report. Reclaim.**

A lightweight, AI-native lost-and-found workspace for campuses and events. The app combines safe public clues, explainable matching, private ownership verification, and recovery coordination in one focused detective workflow.

## What is included

- Premium dark-mode landing page using the provided detective logo
- Responsive dashboard with data-driven case stats
- Explore board with search, lost/found filters, category filters, and item detail modals
- Multi-step lost and found report flows with validation and image previews
- Explainable weighted matching across category, description, color, brand, date, and location
- Private verification questions that never appear in public match cards
- Recovery timeline with approval and handoff guidance
- Interactive notification tray and agent activity center
- Replayable seeded judge demo: intake → match → verification → recovery
- Admin overview with moderation signals and trust health indicators
- Reduced-motion support and responsive mobile navigation

## Data and AI behavior

When Supabase is configured, authentication, reports, matches, notifications, private details, agent runs, activity logs, and recovery records persist in the database. The browser never exposes private server credentials.

The matching engine is a deterministic, explainable fallback. Scores are weighted signals and are not calibrated probabilities. Image similarity is explicitly not evaluated unless a real vision provider is connected. The seeded demo records are labeled as demo data.

## Run locally

```bash
npm install
npm run dev
```

The app works in demo mode without backend credentials. To enable the persistent workspace, provide the public Supabase URL and anon key through the variables listed in `.env.example`.

## Build and checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Measured size

Measured from the production build on December 10, 2026:

- Source: approximately 140 KB
- Public assets: approximately 552 KB
- Production static output: approximately 816 KB
- JavaScript bundle: 208.25 KB before gzip, 63.83 KB gzip
- CSS bundle: 54.10 KB before gzip, 13.00 KB gzip

The provided logo is the only bundled image. Demo item photography is loaded from optimized remote Pexels URLs, while uploaded images are previewed locally and can be connected to Supabase Storage for production persistence.

## Deployment notes

The project is a standard Vite React TypeScript app and is suitable for GitHub export and Vercel deployment. Set the public Supabase URL and anon key as deployment variables, then use the standard Vite build command. The database migration lives under `supabase/migrations/` and enables row-level security for private data.

## Privacy considerations

Public item records contain only safe recognition clues. Private distinguishing details and verification answers are stored separately and remain scoped to the authenticated people involved in a case. Match scores never approve ownership on their own.
