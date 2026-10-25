# Phase 9 production-readiness record

Last reviewed: 2026-10-25

## Automated release gates

- `npm run check` — TypeScript, ESLint, 167 unit tests, content validation, scenario validation, direct-dependency license allow-list, visual provenance, production build, and bundle secret/artifact scan.
- `npm audit --audit-level=high` — live npm advisory gate; the 2026-10-25 audit reported zero vulnerabilities.
- `npm run test:e2e` — the full Chromium suite, including targeted accessibility coverage.
- `BASE_URL=https://deployed-origin.example npm run smoke:host` — health and nested-route checks against a deployed origin.

CI repeats the static and browser gates on every push and pull request. Failed Playwright artifacts are retained for seven days.

## Accessibility and responsive audit

The targeted browser audit covers home, learning, encyclopedia, comparison, the flagship case, Studio, Simulation Lab, a challenge, and My Work in light and dark themes. It checks WCAG 2 A/AA rules with axe, 390px page-level overflow, skip-link behavior, tab-list arrow navigation, dismissible mobile navigation, and exact table alternatives for simulation charts.

Manual checks still required before a public release:

- 200% browser zoom and screen-reader announcements on one full flagship journey.
- Meaning and distinguishability of graph shapes, line styles, and chart palettes without relying on color alone.
- Keyboard usability of every edit field and exported-report action on both hosted builds.

## Import, migration, scale, and cancellation

- Imports are capped at 10 MB and must have a `.json` name plus a JSON-compatible media type.
- Invalid JSON, null bytes, unsupported schema versions, oversized collections, duplicate identifiers, self-relations, missing references, parent/reporting cycles, and invalid value-stream references are rejected before persistence.
- Schema-v1 migration preserves the supported Phase 5 `isCaptain` and `productBacklogId` aliases without mutating input.
- A unit test validates, projects, and analyzes a 500-node/499-edge organization without truncation.
- Playwright covers cancellation of the Web Worker simulation and verifies the UI returns to a reusable state.

## Supply chain, source attribution, and browser bundle

- Direct dependencies are limited to an explicit permissive-license allow-list: 0BSD, Apache-2.0, BSD-2-Clause, BSD-3-Clause, CC0-1.0, ISC, MIT, and MPL-2.0.
- Every registered visualization is an original application implementation and declares the encyclopedia concepts from which it derives; those concepts must have primary-source references.
- Content and scenario validators separately enforce source and reference integrity.
- The post-build audit rejects environment files, source maps, certificate/key artifacts, private-key blocks, common provider-key formats, and suspicious secret-bearing `VITE_*` names in `dist`.
- The application is local-first and requires no API key, backend, analytics service, or mandatory network call.

## Host parity and release checklist

Use the same tagged commit on both hosts.

1. Confirm `/health` returns HTTP 200 and `ok`.
2. Run `npm run smoke:host` with `BASE_URL` set to the deployed origin.
3. Open `/cases/e-commerce-platform` directly and refresh it.
4. Open the current design in Studio, modify the graph, wait for **Saved**, and refresh.
5. Open `/simulation?lab=org`, run the experiment, and inspect chart tables.
6. Open `/challenges/feature-team-redesign`, complete/check the design, and refresh attempt history.
7. Export the organization JSON and an experiment/case report.
8. Confirm no browser console errors, failed chunks, CSP violations, or route 404s.

| Target | Deployed URL | Revision/tag | `/health` | Nested routes | Flagship journey |
| --- | --- | --- | --- | --- | --- |
| Netlify | Pending host access | Pending Phase 9 commit/tag | Pending | Pending | Pending |
| Railway | Pending host access | Pending Phase 9 commit/tag | Pending | Pending | Pending |

Phase 9 is not release-complete until both rows contain actual public URLs and the full flagship journey passes on the same tagged revision.
