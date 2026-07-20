# Definition of Done

A change is done when all of the following are true — not just "the happy path works once."

## Always

- [ ] **Tests pass**: `npm test` is green.
- [ ] **Type check is clean**: `npm run check` (`astro check`) reports 0 errors.
- [ ] **Build succeeds**: `npm run build` completes with no errors (this also validates every
      content entry against its Zod schema — a bad place/event Markdown file fails the build).
- [ ] **No secrets committed**: not currently applicable (no secrets exist in this project yet —
      see `security-checklist.md`), but re-check this the moment a real API key/credential is
      added.

## If you touched the map, calendar, or directory pages

- [ ] **Verified in a real browser, by hand** — a live smoke test per `testing-standards.md`'s
      "Live smoke tests" section. Type checks and unit tests prove the filtering/date logic is
      correct; they don't prove the Leaflet map actually renders markers or that geolocation
      falls back sensibly when denied.
- [ ] The no-JS `directory/index.astro` page still lists the new/changed content — it's the
      accessibility/no-JS fallback for the map (NFR4), and it's easy to update the map without
      remembering it has a sibling page.

## If you made an architecturally significant choice

- [ ] It's captured as an ADR in `decisions/` (see `decisions/template.md`) — not just explained
      in conversation. "Significant" means: it constrains future choices, it wasn't the only
      reasonable option, or a future contributor would reasonably ask "why is this built this
      way" (e.g. the static-vs-SSR call for subdomain routing, documented in ADR-0001).

## Docs kept in sync, not just code

- [ ] `ARCHITECTURE.md`'s Risks section still accurately describes the subdomain-routing gap —
      don't let it silently go stale if that gap gets closed (or gets worse).
- [ ] `REQUIREMENTS.md` reflects any scope change (a new filter, a new city, a schema field).

## Before opening a pull request

See `review-checklist.md` for what a reviewer will check, and `.github/PULL_REQUEST_TEMPLATE.md`
for what to fill in.
