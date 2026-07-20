# Architecture: NearbyGem (Lee's Summit, MO MVP)

## High-Level Overview
A statically-generated Astro site deployed to Netlify. All place/event content lives
in Astro content collections (Markdown + frontmatter), organized per city. Two
interactive Astro "islands" (client-side JS loaded only where needed) provide the map
and the events calendar; everything else — detail pages, the gems list, the
homepage — is plain server-rendered HTML for speed, SEO, and a no-JS fallback.

## Options Considered

### Map provider
- **A — Google Maps / Mapbox**: best-in-class geocoding/UX, but requires an API key,
  billing setup, and usage limits — overhead not justified for a single-city MVP
  link farm with a handful of markers.
- **B — Leaflet + OpenStreetMap tiles (chosen)**: no API key, no billing, solid
  marker/popup support via the `leaflet` package alone. Matches the "no paid map API"
  constraint in REQUIREMENTS.md. Tradeoff: OSM tile styling is plainer and geocoding
  (address → lat/lng) isn't built in — addressed by storing lat/lng directly on each
  content entry rather than geocoding at runtime. Coincident coordinates (the "two
  listings at one venue" edge case) are handled with a small deterministic jitter
  applied client-side, not a clustering plugin — not worth the extra dependency at
  single-city, single-digit-markers-per-block scale; revisit (e.g.
  `leaflet.markercluster`) if a city's marker density grows enough to need it.

### Content/data model
- **A — One `listings` collection with a `type: place | event` discriminator**:
  fewer files, but place-only fields (`openedDate`/`closedDate`) and event-only fields
  (`occurrences`) would all have to be optional on every entry, weakening schema
  validation (AC6 wants bad data to fail the build).
- **B — Separate `places` and `events` collections sharing a common base shape
  (chosen)**: stronger per-collection validation, and matches how the two are
  actually used differently (map + gems list vs. calendar + agenda). Common fields
  (name, description, category, geo, city, link, tags) are duplicated in both zod
  schemas rather than shared via inheritance — Astro content collections don't
  support schema composition cleanly, and two ~10-line schemas are cheap to keep in
  sync manually.

### Events / recurrence
- **A — Full recurrence engine (RRULE-style: "3rd weekend of September")**: correct
  forever, but nontrivial to build/test and unnecessary — admin-curated content
  (per REQUIREMENTS.md) means a human updates next year's dates once announced.
- **B — Explicit `occurrences: [{start, end, label?}]` list per event (chosen)**:
  the content author lists known upcoming date ranges directly. Simple, matches the
  "hybrid, start admin-curated" content model, and the calendar just renders whatever
  occurrences exist rather than computing them.

### Multi-city / subdomain routing
- **A — Separate Netlify site per city**: simplest per-city mental model, but doesn't
  scale (a new deploy/config/DNS entry per city) and contradicts the "one site,
  dynamic by subdomain" decision.
- **B — Single Astro site, city resolved from the request host (chosen)**: one
  deployment; Astro middleware (`src/middleware.ts`) reads the `Host` header, maps it
  to a city slug via a small registry (`src/config/cities.ts`), and every page queries
  content scoped to that city. For the MVP, only `lee-summit` is registered and the
  apex domain (`nearbygem.com`) and any unrecognized host fall back to it. Adding a
  city later is a content + registry change, not a data-model rewrite — **but see the
  important caveat in Risks**: the host-based part of this only takes effect once the
  site runs in `server`/`hybrid` output; in the current fully-static MVP build it
  resolves to the default city for every page (which is the correct MVP behavior, not
  a bug, since only one city exists), and that's a real gap to close before a second
  city ships, not just a DNS/config step.

### Calendar UI
- **A — FullCalendar (or similar) library**: richer interaction out of the box, but a
  sizeable JS dependency for a page that just needs to show festival dates.
- **B — Small custom vanilla-TS month grid + agenda list (chosen)**: reads directly
  from the same `occurrences` data as the agenda list, no extra dependency, consistent
  with NFR6 (JS only loads where needed, and stays light).

## Components

```
apps/nearbygem/
├── src/
│   ├── config/
│   │   └── cities.ts              City registry: slug, name, subdomain, center lat/lng
│   ├── content/
│   │   ├── config.ts               Zod schemas for `places` and `events` collections
│   │   ├── places/lee-summit/*.md  Place entries (restaurants, parks, attractions...)
│   │   └── events/lee-summit/*.md  Event entries (festivals, seasonal happenings)
│   ├── components/
│   │   ├── Header.astro / Footer.astro
│   │   ├── FilterPanel.astro       Category / radius / opened-in-last-year / show-closed / search controls
│   │   ├── MapView.astro           Leaflet island: renders markers, wires FilterPanel to the map
│   │   └── EventCalendar.astro     Month grid + agenda island
│   ├── layouts/
│   │   └── BaseLayout.astro
│   ├── lib/
│   │   ├── geo.ts                  Haversine distance, radius filter
│   │   ├── filters.ts              Shared filter predicate logic (category/radius/search/recency/closed)
│   │   ├── icons.ts                Category → emoji icon lookup (gem cards)
│   │   └── city.ts                 Host → city slug resolution
│   ├── middleware.ts               Sets Astro.locals.city from the request host
│   ├── pages/
│   │   ├── index.astro             City homepage (curated highlights)
│   │   ├── map.astro                Full map + filters page
│   │   ├── events/index.astro      Calendar + agenda page
│   │   ├── gems/index.astro        Filterable card-grid gems list (no-JS fallback)
│   │   ├── history.astro           Population growth + notable openings timeline
│   │   ├── places/[...slug].astro  Place detail pages
│   │   └── events/[...slug].astro  Event detail pages
│   └── styles/global.css
├── docs/                            ai-dev-kit practices (copied + filled in)
├── REQUIREMENTS.md
├── ARCHITECTURE.md
├── README.md
├── astro.config.mjs
├── netlify.toml
├── package.json
└── tsconfig.json
```

## Integration Points
- **OpenStreetMap tile server** (external, unauthenticated): `MapView.astro` loads
  Leaflet from npm and points at the standard OSM tile endpoint. No key, subject to
  OSM's tile usage policy — fine at MVP traffic levels; revisit (e.g. a paid tile
  provider) if traffic grows.
- **Browser Geolocation API**: `MapView.astro`'s radius filter requests
  `navigator.geolocation`; on denial/unavailability it falls back to the current
  city's `center` from `src/config/cities.ts` (FR3, edge case in REQUIREMENTS.md).
- **Outbound listing links**: every place/event's `link` field points to that
  business/event's own website or social page — the core "link farm" value; this
  site does not host booking, menus, or ticketing itself.
- **Netlify hosting**: static build output (`astro build`) deployed via
  `netlify.toml`, same pattern as `apps/czech-slovak-club`.

## ASCII Diagram
```
                     ┌───────────────────────────┐
                     │   Netlify (static hosting) │
                     └──────────────┬─────────────┘
                                    │ serves prebuilt HTML/JS
                                    ▼
     Browser ──requests──▶ nearbygem.com / <city>.nearbygem.com
        │                         │
        │                 middleware.ts reads Host header
        │                 → resolves city via src/config/cities.ts
        │                         │
        │        ┌────────────────┼─────────────────┐
        │        ▼                ▼                  ▼
        │   index.astro       map.astro         events/index.astro
        │   (highlights)   (Leaflet island +    (calendar + agenda
        │                   FilterPanel)          islands)
        │        │                │                  │
        │        └──────┬─────────┴─────────┬────────┘
        │               ▼                   ▼
        │       places/[slug].astro   events/[slug].astro   (SEO detail pages)
        │               │                   │
        │               └─────────┬─────────┘
        │                         ▼
        │                 outbound `link` field
        │                         │
        └──no-JS fallback──▶ gems/index.astro (card grid, tag filter is JS enhancement)

  Map island also calls:
     Leaflet + OpenStreetMap tiles (external, unauthenticated)
     navigator.geolocation (browser API, optional/gracefully degrades)
```

## Risks
- **Host-based city routing doesn't run per-request in static output (confirmed at
  build time, not just theoretical)**: `astro build` in the default `static` output
  mode prerenders every page once; Astro logs
  `Astro.request.headers is unavailable in "static" output mode` during that build,
  confirming `src/middleware.ts` never actually sees a real `Host` header — it always
  falls back to `defaultCity`. That's the *correct* result for this single-city MVP
  (there's nothing to route between yet), but it means the subdomain routing is not
  actually wired end-to-end — it's the data-model half of the "dynamic by subdomain"
  decision, not the routing half. Before a second city ships, one of these has to
  happen: (a) switch `astro.config.mjs` to `output: 'server'` (or `'hybrid'`) with the
  `@astrojs/netlify` adapter so Netlify Functions/Edge Functions run the middleware
  per real request — `src/middleware.ts` and `src/lib/city.ts` need no changes, this
  is purely an output-mode + adapter + Netlify wildcard-domain change; or (b) fall
  back to Option A from "Multi-city / subdomain routing" above (separate static
  deploys per city) if avoiding any server component is preferred over one dynamic
  routing hop. Wildcard subdomain DNS/SSL (`*.nearbygem.com`) also isn't configured on
  Netlify yet either way — deferred until a second city is actually being added.
- **OpenStreetMap has no built-in geocoding**: content authors must supply lat/lng by
  hand per entry (e.g. via an OSM/Nominatim lookup while writing content) rather than
  typing an address and having the map place it automatically. Acceptable at
  admin-curated MVP scale; revisit if content volume or open submissions grow.
- **Seed content is real but AI-researched, not owner-verified**: the Lee's Summit
  entries shipped with this MVP (Legacy Park, the municipal airport, Unity Village,
  downtown, Third Street Social, Summit Hickory Pit BBQ, the Music & Arts Festival, the
  farmers market) are real places/events found via web search, with coordinates
  geocoded via OpenStreetMap/Nominatim from their real addresses — not fabricated
  placeholder names. Every entry still ships `verified: false` with a content note
  citing its sources, because no one has personally confirmed current hours, exact
  closure dates, or live status against the business/venue itself. Treat `verified`
  as the actual signal for "an owner checked this," not as a formality.
- **No moderation/submission pipeline**: by design for the MVP (FR11 keeps the schema
  ready for it), but if "hybrid" later means opening submissions, that's a genuinely
  new piece of infrastructure (form handling, a queue, spam control), not just a
  content change.
