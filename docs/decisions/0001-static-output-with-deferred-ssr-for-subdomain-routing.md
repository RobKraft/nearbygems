# ADR-0001: Static output for the MVP; subdomain routing deferred to a future SSR switch

**Status:** Accepted
**Date:** 2026-07-12

## Context

The product decision (made before implementation started) was "one site, dynamic by subdomain" —
a single Astro deployment where `leessummit.nearbygem.com`, `kansascity.nearbygem.com`, etc. all
resolve to the same codebase but render different cities' content, rather than a separate
deployment per city. The MVP, however, ships only one city (Lee's Summit) and has a hard
requirement to be static-first (no application server, cheap Netlify hosting).

Astro middleware (`src/middleware.ts`) was written to read the request's `Host` header and resolve
a city via `src/config/cities.ts`. Running `astro build` surfaced a real constraint:
`Astro.request.headers` (and therefore the `Host` header) is unavailable in Astro's default
`static` output mode — pages are prerendered once at build time, when there is no real per-visitor
request to read a `Host` header from.

## Decision

Ship the MVP with `output: 'static'` (the default) and `src/middleware.ts` resolving to the
default city whenever no usable `Host` header is present — which, in static output, is always.
This is correct behavior for a single-city MVP (there's nothing to route between), and it keeps
`REQUIREMENTS.md`'s NFR1 (static-first) and NFR2 (multi-city-*ready data model*) both true, without
overbuilding SSR infrastructure a single city doesn't need yet.

The city registry, per-city content folders, and host-resolution logic (`src/lib/city.ts`) are
built now because the data model was already going to need it; the *routing* half is explicitly
deferred.

## Alternatives considered

- **Switch to `output: 'server'`/`'hybrid'` with the `@astrojs/netlify` adapter now**, so the
  middleware actually runs per-request via Netlify Functions/Edge Functions. Rejected for the MVP:
  adds real infrastructure (functions, cold starts, a new deploy target) to solve a problem
  (differentiating between cities) that doesn't exist yet with one city.
- **Separate static Netlify site per city** (the originally-rejected "Option A" for subdomain
  routing). Still avoided — it's the thing the "dynamic by subdomain" product decision explicitly
  chose not to do, and it doesn't scale past a handful of cities without real per-city deploy
  overhead.

## Consequences

- The MVP correctly ships a working single-city static site today.
- **Before a second city ships**, this project must switch to `server`/`hybrid` output + the
  Netlify adapter (or revisit this ADR and choose the per-city-deploy alternative instead) — this
  is real follow-up work, not a config toggle. See `ARCHITECTURE.md`'s Risks section, which must
  stay in sync with this ADR.
- `src/middleware.ts` and `src/lib/city.ts` require no code changes when that switch happens —
  they were written against the real per-request `Host` header contract from the start, just not
  exercised by static output.
