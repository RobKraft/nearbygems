# Local machine setup checklist

## 1. Prerequisites

- **Version control**: Git — check with `git --version`.
- **Node.js**: 20+ — check with `node --version`. Install from nodejs.org or a version manager
  (nvm, fnm, volta).
- **No containers, no database, no other services required** — this is a static site with no
  local infrastructure to run.

## 2. Step-by-step project setup

```
cd apps/nearbygem
npm install
npm test          # run the unit test suite (30+ tests, src/lib/*.test.ts)
npm run check     # TypeScript/Astro type check
npm run dev        # local dev server, default http://localhost:4321
```

No environment variables or secrets are needed to run this locally — see
`security-checklist.md`.

## 3. How to verify the setup actually worked

- `npm test` prints `Test Files N passed` with 0 failed.
- `npm run dev` and visiting `http://localhost:4321` shows the homepage with "Legacy Park" /
  "Lee's Summit Municipal Airport Plane Watching" content; `/map` shows an interactive Leaflet map
  with markers; `/events` shows a month calendar.
- `npm run build` completes and writes static output to `dist/`.

## 4. Repository conventions

- Content changes (adding/editing a place or event) are Markdown files under
  `src/content/places/lee-summit/` or `src/content/events/lee-summit/` — no code change required
  to add a listing.
- Branch naming / commit style: not yet formalized (no remote/collaborators yet) — follow the
  root Dev Kit's general git conventions in the meantime.
- One coherent change per PR/commit — see `review-checklist.md`.
