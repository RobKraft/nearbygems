# Coding standards

## Language and tooling

- Language/runtime: TypeScript on Astro 4, Node 20+.
- Linter/formatter: none configured yet (small project, single contributor so far) — a known gap,
  not a deliberate choice. Add ESLint/Prettier before this project has more than one regular
  contributor.
- Type checker: TypeScript in `astro/tsconfigs/strict` mode (`tsconfig.json`), enforced via
  `npm run check` (`astro check`). Not currently wired into CI (no CI exists yet) — run it by
  convention before considering a change done (see `definition-of-done.md`).
- Test runner: Vitest (`npm test`), plain `describe`/`it` functions, no test-class hierarchies.

## Comments and docstrings

- **Module/file-level docs are the primary documentation.** `REQUIREMENTS.md` and
  `ARCHITECTURE.md` at the project root are the source of truth for *why*; individual files don't
  need to restate it.
- **Default to no inline comments.** The one place this project leans on a comment is
  `src/lib/calendar.ts`'s `isSameOrBetween` — a genuinely non-obvious UTC-vs-local timezone
  footgun (an off-by-one bug this project actually hit and fixed) that isn't derivable from
  reading the line itself.
- Skip function docs when the name already says what it does (most of `src/lib/*.ts`).

## Types and data modeling

- Content that crosses the content/site boundary (every place and event) is validated by Zod
  schemas in `src/content/config.ts` — an invalid entry fails `astro build`, not a silent bad
  page (AC6 in `REQUIREMENTS.md`).
- Closed-vocabulary fields (`category`, `status`) are Zod enums, not bare strings.
- Every exported function in `src/lib/*.ts` is fully typed; component `Props` interfaces are
  explicit rather than inferred.

## Testability: dependency injection over monkeypatching internals

Doesn't apply in the usual sense here — this project has no database client, HTTP client, or
third-party SDK wrapped in application code to inject. The one place this principle shows up:
`src/lib/geo.ts`, `filters.ts`, and `calendar.ts` are pure functions that take their inputs as
arguments (including `now: Date`, injected rather than read from `new Date()` internally), which
is exactly what makes them testable without mocking the clock — see the `now` parameter pattern
in `filters.test.ts` and `calendar.test.ts`.

## Lazy-load optional/heavy dependencies

Leaflet (the heaviest dependency) is only imported inside `MapView.astro`'s `<script>` island, and
Astro only ships that JS bundle to the `/map` page — not site-wide. Follow the same pattern for
any future heavy client-side dependency: import it inside the specific island that needs it.

## Errors: name the failure, don't swallow it

- A malformed content entry fails the Astro build with a schema error naming the field — don't
  add a `try/catch` that would swallow that and ship a broken page instead.
- Don't add error handling for scenarios that can't happen (e.g. defensive null checks on values
  Zod has already validated as required).

## Configuration

There is no environment-variable-driven runtime config yet (no API keys, no secrets — see
`security-checklist.md`). The one piece of "configuration" is `src/config/cities.ts` (the city
registry) — if real config (env vars, feature flags) is ever needed, it should flow through one
new module, not scattered `import.meta.env` reads.

## Repository layout

- `src/content/` — Zod-validated place/event data, organized per city
  (`src/content/places/<city-slug>/*.md`).
- `src/lib/` — pure, unit-tested TypeScript (geo distance, filtering, calendar math). No Astro/DOM
  imports here — that's what keeps this layer trivially testable with Vitest.
- `src/components/` — Astro components, including the two client-side islands (`MapView.astro`,
  `EventCalendar.astro`). Client `<script>` blocks import from `src/lib/`, never duplicate its
  logic — see the timezone bug in `coding-standards.md` above for why duplicating date logic is a
  real risk, not a hypothetical one.
- `src/pages/` — routes. Detail pages (`places/[...slug].astro`, `events/[...slug].astro`) and the
  `directory/` page are fully server-rendered with no client JS, by design (NFR4's no-JS
  fallback) — don't add a client `<script>` requirement to these without also updating
  `directory/index.astro` to keep working without it.
