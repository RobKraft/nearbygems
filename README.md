# NearbyGem — Lee's Summit, MO

## Overview
NearbyGem (nearbygem.com) helps people who **live in** a town find things to do nearby that they
might not know about — a free spot to watch planes land at the local airport, a regionally-known
garden most residents have never visited, a new non-chain restaurant, an annual festival. It's
primarily a curated **link farm**: every listing points out to the place/event's own site. Content
is browsable on an interactive map (with radius search), filterable (category, distance, "opened
in the last year," closed-place history), and events that aren't open year-round get their own
calendar.

This MVP covers a single city, **Lee's Summit, Missouri**. See `REQUIREMENTS.md` for the full
functional/non-functional requirements and `ARCHITECTURE.md` for the component breakdown,
options considered, and — importantly — the "what's missing" note on subdomain routing under
Risks. `docs/` has the fuller process/standards docs (coding standards, testing standards,
security checklist, ADRs).

## Installation
Requires Node.js 20+.

```bash
cd apps/nearbygem
npm install
npm run dev       # http://localhost:4321
```

## Running tests and checks
```bash
npm test          # Vitest unit tests for src/lib/*.ts (distance, filters, calendar math)
npm run check      # TypeScript/Astro type check
npm run build      # production build to dist/ — also validates every content entry's schema
```

## Configuration
No environment variables or API keys are required — the map uses Leaflet + OpenStreetMap tiles
(no key), and there's no database or backend. See `docs/security-checklist.md`.

| What | Where | Notes |
|---|---|---|
| City registry (name, subdomain, map center) | `src/config/cities.ts` | Only `lee-summit` is registered for the MVP. |
| Place/event content | `src/content/places/lee-summit/*.md`, `src/content/events/lee-summit/*.md` | See "Adding a place or event" below. |
| Content schema | `src/content/config.ts` | Zod schemas — an invalid entry fails `npm run build`. |

## Usage

### Site map
| Route | Purpose |
|---|---|
| `/` | Homepage — intro + "happening soon" / "recently opened" highlights |
| `/events` | Month-grid calendar + upcoming agenda for festivals/seasonal events |
| `/gems` | Card grid of every place, filterable by tag — the no-JavaScript fallback to `/map` (`/directory` redirects here) |
| `/map` | Interactive map with category/radius/search/recency/closed filters |
| `/history` | Population growth and notable openings over the decades |
| `/places/<slug>` | Individual place detail page |
| `/events/<slug>` | Individual event detail page |

### Adding a place
Create a new Markdown file in `src/content/places/lee-summit/`:

```markdown
---
name: Example Place
category: restaurant   # restaurant | park | activity | attraction | free | entertainment | shopping | other
description: One or two sentences.
city: lee-summit
address: "123 Main St, Lee's Summit, MO"
lat: 38.9108
lng: -94.3822
link: "https://example.com"
tags: [outdoors, free]
status: open            # open | closed
openedDate: 2026-06-01   # optional, omit entirely if unknown — powers the "opened in the last year" filter
verified: true           # set true once you've confirmed the address/hours/link yourself
---

Any extra body copy for the detail page goes here.
```

`openedDate` and `closedDate` are both fully optional — leave them out if you don't know when a
place opened (most existing places, realistically). Only `closedDate` matters for a currently-open
place, and only if you happen to know it.

Set `status: closed` and add `closedDate` (if known) to keep a closed place as browsable history
instead of deleting it — it's hidden from the map/gems list by default; visible via the "show
closed" toggle (map) or the "Closed gems" section (gems list).

### Geocoding an address to lat/lng
This project has no geocoding UI — coordinates are entered by hand per listing (see ADR-0002).
Ask Claude to look one up for you (it queries OpenStreetMap's free Nominatim service, the same
data source the map itself uses), or do it yourself:

```
https://nominatim.openstreetmap.org/search?q=<url-encoded address>&format=json&limit=1
```

Nominatim's usage policy caps this at ~1 request/second and asks for an identifying `User-Agent`
header — fine for occasional manual lookups, not something to script into a bulk import without
reading their policy first.

### Adding an event
Same idea in `src/content/events/lee-summit/`, but with `occurrences` instead of
`status`/`openedDate`/`closedDate`:

```yaml
occurrences:
  - start: 2026-09-19
    end: 2026-09-20
    label: "2026 dates"
```

Add a new `occurrences` entry each year once real dates are announced — this project doesn't
compute recurrence automatically, see the "Events / recurrence" section of `ARCHITECTURE.md`.

### Adding a second city
1. Add an entry to `src/config/cities.ts` (slug, name, subdomain, map center).
2. Create `src/content/places/<new-slug>/` and `src/content/events/<new-slug>/` with that city's
   content.
3. **Before this actually works on its own subdomain**, read `ARCHITECTURE.md`'s Risks section and
   ADR-0001 — the current static build always resolves to the default city, so this step needs an
   `output: 'server'`/`'hybrid'` + Netlify adapter switch first, not just content and DNS.

## Known gaps (see seed content and ARCHITECTURE.md for full detail)
- Seed content shipped with this MVP (Legacy Park, the airport plane-watching spot, Unity Village,
  downtown, Third Street Social, Summit Hickory Pit BBQ — kept closed for history, the Music & Arts
  Festival, the farmers market) is real, web-researched data with geocoded coordinates and sourced
  links — not fabricated placeholders. It still ships `verified: false` with a content note citing
  sources, since no one has personally confirmed current hours/status against the business/venue
  itself. Confirm before real launch.
- Subdomain-based multi-city routing is data-model-ready but not routing-ready — see
  `ARCHITECTURE.md` Risks and `docs/decisions/0001-...md`.

## Troubleshooting
- **Map shows no markers:** check the browser console — Leaflet requires the page to be served
  over HTTP (via `npm run dev`/`npm run preview`), not opened as a `file://` path.
- **Radius filter seems to use the wrong center:** if geolocation permission was denied or timed
  out, the filter falls back to the city's `center` in `src/config/cities.ts`, which is
  intentional (FR3) — not a bug.
- **`npm run build` fails with a schema error:** a content Markdown file's frontmatter doesn't
  match `src/content/config.ts` — the error names the file and field.

## Changelog
- Initial MVP: Astro + Netlify, Leaflet/OpenStreetMap map with category/radius/search/recency/
  closed filters, events calendar (month grid + agenda), place/event detail pages, no-JS
  directory fallback, city-scoped content model, 30+ unit tests, ai-dev-kit practices docs and
  ADRs.
