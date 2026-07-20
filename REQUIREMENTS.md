# Requirements: NearbyGem (Lee's Summit, MO MVP)

## Summary
NearbyGem (nearbygem.com) is a directory site that helps people who **live in** a town
find things to do nearby that they might not know about — from well-known regional
attractions and annual festivals down to mundane free finds (e.g. watching planes take
off at the local municipal airport). It is primarily a curated **link farm**: every
listing points out to the place's own website/social page rather than replacing it.
Content is browsable on a map, searchable, and filterable. The MVP covers a single
city, Lee's Summit, Missouri, but the data model and routing are designed so
additional cities can be added later as subdomains (e.g. `kansascity.nearbygem.com`)
without a rebuild.

## Functional Requirements
- FR1: The site lists **places** (restaurants, parks, attractions, free/low-key
  activities) and **events** (annual festivals and other things that aren't open
  year-round), each as its own content entry with a name, description, category,
  location, and an outbound link to the place/event's own site or page.
- FR2: An interactive **map** shows all places/events for the current city as markers,
  with popups linking to each item's detail page.
- FR3: The map supports **radius search** — "within N miles of a point" — where the
  point defaults to the user's browser geolocation (if granted) or a city-center
  fallback, and the radius is adjustable (e.g. 1 / 5 / 10 / 25 miles).
- FR4: A **text search** filters listings by name/description/tags, combinable with
  the other filters.
- FR5: A **category filter** (restaurant, park, activity, attraction, free, event,
  etc.) narrows both the map and any list views.
- FR6: An **"opened within the last year"** filter/toggle surfaces recently-opened
  places, based on each place's `openedDate`.
- FR7: Places can be marked **closed** (with a `closedDate`) rather than deleted, so
  the site can retain a browsable history of places that used to exist. Closed places
  are hidden from default views but visible via a "show closed" toggle.
- FR8: An **events calendar** page shows events that aren't open all the time (annual
  festivals, seasonal happenings) as both a month-grid calendar and a chronological
  upcoming-events list, filterable by category.
- FR9: Every place/event has its own static **detail page** (SEO-friendly, linkable),
  reachable from the map, the calendar, and a card-grid **gems list** page that works
  without JavaScript.
- FR10: The homepage for a city introduces the site and surfaces a curated subset
  (e.g. "recently opened," "happening this weekend," "hidden gems") with links into
  the map/calendar/gems list.
- FR11: Content (places and events) is authored as structured content files
  (admin-curated for MVP), organized per city, so a future submission or aggregation
  pipeline can populate the same schema without a data-model change.

## Non-Functional Requirements
- NFR1: **Static-first**: built with Astro, deployed to Netlify, matching the
  patterns already used in this repo (`apps/czech-slovak-club`). Interactive pieces
  (map, calendar, filters) are client-side islands over statically-generated data —
  no application server or database required for the MVP.
- NFR2: **Multi-city-ready data model, routing deferred**: content is organized per
  city (`src/content/places/<city>/...`, `src/content/events/<city>/...`) and a city
  registry (name, slug, subdomain, center coordinates) resolves which city's data a
  page uses. Adding a *second* city's content is a content + registry change, not a
  schema rewrite. Actually *serving* a second city on its own subdomain additionally
  requires switching from static to server/hybrid output (see ARCHITECTURE.md Risks)
  — that is explicitly out of scope until a second city is really being added, not
  something this MVP claims to have solved end-to-end.
- NFR3: Responsive: usable from ~360px mobile widths (most "what should I do this
  weekend" traffic will be mobile) through desktop.
- NFR4: Accessible: semantic landmarks, keyboard-operable filters, alt text on images,
  map has a non-map fallback (the gems list page) for screen-reader/no-JS users.
- NFR5: SEO: every place/event detail page has a unique title/meta description —
  important since the business model depends on being found via search, not just
  direct traffic.
- NFR6: Fast: map/calendar JS loads only on the pages that need it (Astro island
  hydration), not site-wide.
- NFR7: Maintainable by a non-developer editing Markdown/YAML content files without
  touching the map/calendar/filter code.

## Constraints
- Single city (Lee's Summit, MO) ships in the MVP; other cities are out of scope for
  this pass but must not require an architecture change to add later.
- No user accounts, no open submission form, no moderation queue in the MVP (per the
  "hybrid, start admin-curated" decision) — content is added by editing files.
- No paid map/geocoding API — MVP uses OpenStreetMap tiles via Leaflet (no API key,
  no billing) rather than Google Maps/Mapbox.
- Seed content shipped with this MVP is real (names, addresses geocoded via
  OpenStreetMap/Nominatim, sourced links), researched via web search rather than
  invented — but every entry ships with `verified: false` and a content note citing
  its sources, since no one has personally confirmed current hours/status against the
  business/venue itself. Treat `verified: false` as "AI-researched, not owner-checked"
  before real launch, not as placeholder/fake data.

## Edge Cases
- Browser geolocation denied or unavailable: radius search falls back to a fixed
  Lee's Summit city-center coordinate rather than failing.
- A place has no `closedDate` but `status: closed`: treat as closed with unknown
  closure date rather than crashing the "show closed" view.
- An event with no upcoming `occurrences` (e.g. not yet scheduled for next year):
  still appears on its detail page, but is excluded from the "upcoming"
  calendar list until a date is added.
- Two listings at the identical lat/lng (e.g. multiple vendors at one venue): map
  marker clustering/offset so one doesn't fully hide the other.
- JavaScript disabled: map and interactive filters won't render, but the gems list
  page (server-rendered cards with plain links; tag filtering is a JS enhancement
  layered on top) and every detail page remain fully usable — this is also why the
  gems list page exists, not just the map.
- Radius filter combined with text search and category filter simultaneously: filters
  are additive (AND), not mutually exclusive.
- A listing's `openedDate` is in the future (scheduled opening announced ahead of
  time): excluded from "opened within the last year" until that date passes.

## Acceptance Criteria
- AC1: Map page renders all non-closed Lee's Summit places/events as markers, each
  linking to a working detail page.
- AC2: Radius filter, category filter, text search, and "opened in last year" /
  "show closed" toggles all work individually and in combination, verified by tests
  against the filtering utility functions (not just visually).
- AC3: Events calendar page lists all events with known upcoming occurrences in
  chronological order and renders a month grid highlighting event dates.
- AC4: Gems list page lists every open place as a linked card with zero JavaScript
  required (tag filtering is progressive enhancement), and contains zero broken
  internal links.
- AC5: `npm run build` succeeds with no errors; `npm test` passes.
- AC6: Content schema validates at build time (Astro content collections) — an
  invalid entry (bad category, missing required field) fails the build rather than
  shipping silently broken data.
- AC7: README documents local dev, build, test, and Netlify deploy steps, plus how to
  add a new place/event and how a future second city would be added.
