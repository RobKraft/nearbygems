# Security checklist

## 1. Data sensitivity posture

NearbyGem handles **no PII, no user accounts, no payment data, and no private data of any kind**.
Every place/event listing is meant to be public information (a business's name, address, and
public website link) — it's a curated directory, not a store of personal data. This is the single
biggest fact shaping the checklist below: most of a generic OWASP-style checklist (auth, session
security, data-at-rest encryption) simply doesn't apply yet because there's no user data to
protect. That will change the moment open submissions or user accounts are added — revisit this
whole section at that point, not just the "Network exposure" line below.

## Secrets

There are currently **no secrets or credentials in this project at all** — no API keys (Leaflet/
OpenStreetMap require none), no database credentials, no `.env` file. If a paid map/geocoding
provider or an analytics service is added later, its key must go through a gitignored `.env` with
a committed `.env.example` placeholder, never a hardcoded value in source.

## Third-party data exposure

- **OpenStreetMap tile requests**: the browser requests map tiles directly from OSM's tile
  servers; this sends the visitor's IP and the requested map bounds (i.e. roughly where they're
  browsing) to OpenStreetMap's infrastructure, per their standard tile usage. No listing/user data
  is sent — this is just map tile imagery.
- **Browser Geolocation API**: only invoked with the browser's own permission prompt, and the
  resulting coordinates never leave the browser — they're used entirely client-side for the radius
  filter (`MapView.astro`) and are not sent to any server (there is no server to send them to).

## Injection / untrusted input

- No database, so no query injection surface.
- The only "untrusted input" today is the content Markdown files themselves — but those are
  authored by the site owner (admin-curated, per REQUIREMENTS.md's content model), not by
  arbitrary users, so they're a trusted-author boundary, not an untrusted one. **This changes** if
  open submissions are ever added — at that point, submitted content becomes genuinely untrusted
  input requiring sanitization/moderation, which is explicitly out of scope for this MVP.

## Network exposure

- Auth: none — the entire site is intentionally public.
- Rate limiting: none in the app itself; relies on Netlify's platform-level protections.
- CORS: not applicable — no API endpoints exist to configure CORS on.
- Default credentials: not applicable — no credentials exist yet (see Secrets above).

## Dependencies

No automated dependency vulnerability scanning is configured yet (no Dependabot, no `npm audit` in
CI — there is no CI yet). `npm audit` currently reports a handful of vulnerabilities inherited from
Astro's own toolchain dependencies (not this project's code); this is a known gap to revisit before
this becomes a public production deployment, not something resolved by this MVP.

## Reporting a concern

No formal process yet — small project, no external users at this stage.
