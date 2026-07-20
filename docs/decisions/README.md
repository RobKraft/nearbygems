# Architecture Decision Records

Each ADR captures one decision: the context that forced it, what was chosen, and what it costs.
Read them when wondering "why is this built this way" — the answer should be here, not buried in
a commit message or a chat conversation.

See `apps/local-govt-reporter-ai/docs/decisions/` for nine real, filled-in ADRs from an actual
project — a good reference for the level of concreteness to aim for (real context, real
alternatives that were genuinely considered, real costs admitted, not hedged generic tradeoffs).

## Format

New ADRs use `template.md`. Keep them short — a decision that needs three pages to justify is
usually a sign the decision itself is shaky. Number sequentially, never renumber or delete a
superseded one — mark it "Superseded by ADR-00XX" instead, so the history stays intact.

## Index

| # | Title | Status |
|---|---|---|
| [0001](0001-static-output-with-deferred-ssr-for-subdomain-routing.md) | Static output for the MVP; subdomain routing deferred to a future SSR switch | Accepted |
| [0002](0002-leaflet-openstreetmap-over-paid-map-api.md) | Leaflet + OpenStreetMap over Google Maps/Mapbox | Accepted |
| [0003](0003-separate-places-and-events-collections.md) | Separate `places` and `events` content collections | Accepted |
