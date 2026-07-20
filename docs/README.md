# Project documentation

Start here if you're new to this repo. Suggested reading order:

1. [`../REQUIREMENTS.md`](../REQUIREMENTS.md) — what NearbyGem is, who it's for, and the MVP scope
   (Lee's Summit, MO). Functional/non-functional requirements, constraints, edge cases, acceptance
   criteria.
2. [`../ARCHITECTURE.md`](../ARCHITECTURE.md) — what's actually built: Astro + Netlify, the
   places/events content model, the map and calendar islands, and — importantly — the "what's
   missing" caveat on multi-city subdomain routing under Risks.
3. [`decisions/`](decisions/) — ADRs for the non-obvious calls (static output vs. SSR, Leaflet vs.
   a paid map API, separate content collections vs. one discriminated collection).

Then, as needed:

| Doc | Use it when |
|---|---|
| [`coding-standards.md`](coding-standards.md) | Writing or reviewing code in this repo |
| [`testing-standards.md`](testing-standards.md) | Writing or reviewing tests |
| [`security-checklist.md`](security-checklist.md) | Touching content, external calls, or the subdomain-routing gap |
| [`definition-of-done.md`](definition-of-done.md) | Deciding if a change is actually finished |
| [`review-checklist.md`](review-checklist.md) | Reviewing someone else's (or AI's) PR |
| [`ai-collaboration.md`](ai-collaboration.md) | Understanding how AI collaboration works here |
| [`local-setup-checklist.md`](local-setup-checklist.md) | Setting up this project on a new machine |

The root `../README.md` holds run/build/deploy commands and how to add a new place/event; this
`docs/` tree covers process and standards.
