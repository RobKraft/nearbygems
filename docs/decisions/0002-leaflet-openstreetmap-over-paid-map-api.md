# ADR-0002: Leaflet + OpenStreetMap over Google Maps/Mapbox

**Status:** Accepted
**Date:** 2026-07-12

## Context

The map (FR2/FR3 in `REQUIREMENTS.md`) needs to render a handful of markers per city and support a
radius search from a point. Google Maps and Mapbox both offer richer built-in geocoding and nicer
default tile styling, but both require an API key and billing setup even within their free tiers.
This is a single-city MVP link farm with no revenue yet.

## Decision

Use Leaflet with OpenStreetMap tiles. No API key, no billing account, no usage cap to monitor.
Each place/event stores its own `lat`/`lng` directly in its content frontmatter rather than relying
on runtime geocoding — content authors look up coordinates once when writing the entry (e.g. via
an OSM/Nominatim search) instead of the map geocoding a typed address on every page load.

## Alternatives considered

- **Google Maps / Mapbox**: better default styling and built-in geocoding, but the API
  key/billing setup is real overhead for a project with no revenue and a handful of markers.
  Revisit if the map needs live address-to-coordinate geocoding at content-authoring scale (e.g.
  open submissions where a submitter types an address instead of an admin looking up coordinates).
- **`leaflet.markercluster` for coincident-marker handling**: not included as a dependency; instead
  `MapView.astro`'s client script applies a small deterministic offset when multiple listings share
  exact coordinates. Not worth an extra dependency at single-digit-markers-per-block density;
  revisit if a city's listing density grows enough to need real clustering.

## Consequences

- Zero cost, zero credentials to manage or accidentally leak (see `security-checklist.md`).
- Content authors must supply coordinates by hand per listing — acceptable at admin-curated MVP
  scale (per REQUIREMENTS.md's content model), but would become a real bottleneck if open
  submissions are ever added without also adding a geocoding step.
- OSM tile styling is plainer than a paid provider's; acceptable tradeoff for a directory site
  where the map is a navigation aid, not the visual centerpiece.
