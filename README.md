# Org Design Lab

Org Design Lab is a local-first learning application for understanding, modelling, and testing IT organisation designs. It combines an evidence-labelled encyclopedia, guided lessons, a multi-view organisation studio, seeded flow simulations, and data-backed challenges.

The core application is static and works without an account, backend, API key, or AI service. Organisation documents, snapshots, challenge attempts, and progress are stored in the browser.

## Implemented

- 82 encyclopedia articles (76 reviewed) with primary-source references, limitations, related concepts, full concept graph, search, historical timeline, and comprehensive side-by-side comparison.
- Six learning paths containing 30 lessons and checked quizzes.
- A canonical organisation editor with Org Chart, Team Topologies, Architecture, Org Topologies, MADE, unFIX, LeSS, and cross-framework comparison views; typed relations; diagnostics; undo/redo; IndexedDB autosave; and JSON/PNG export.
- A reproducible simulation lab for bottlenecks, AI capacity shifts, organisation redesign, and cognitive-load sensitivity.
- 24 challenges with deterministic criteria, reflection rubrics, hints, model answers, persistent attempt history, and graph-based reference designs where applicable.
- Interactive culture and classical-organisation visualizations, including Schein, CVF, Westrum, span of control, and structural patterns.
- Thirteen fictional teaching cases; five have guided and unguided modes, and three have inspectable current/reference A/B snapshots.
- A deterministic framework-selection guide and transparent change-recommendation planner with printable and Markdown reports; no AI service required.
- Responsive light, dark, and system themes.

The 46-unit Nimbus case demonstrates all four modern framework lenses on one canonical document, including explicit partial mappings and insufficient-data states. See [`docs/IMPLEMENTATION_STATUS.md`](docs/IMPLEMENTATION_STATUS.md) for the exact phase status and known limitations.

## Technology

- React 19, TypeScript, Vite, and React Router
- Zustand and IndexedDB (`idb`) for local state and persistence
- Cytoscape and Dagre for organisation/service graphs
- Recharts for quantitative results
- Zod for imported-document validation
- Vitest and Playwright for unit and browser coverage

## Local development

Prerequisite: Node.js 22 (see `.nvmrc`) and npm.

```bash
npm install
npm run dev
```

Vite prints the local URL when it starts (normally `http://localhost:5173`).

Useful checks:

```bash
npm run typecheck
npm run lint
npm test
npm run validate:content
npm run validate:scenarios
npm run build
npm run test:e2e
```

`npm run check` runs type checking, linting, unit tests, and the production build.

## Production build and hosting

```bash
npm run build
npm run preview
```

The static output is written to `dist/`. Netlify configuration is provided in `netlify.toml`; the included `Dockerfile` and `Caddyfile` serve the same single-page application in a container. Both hosting targets must redirect unknown routes to `index.html` so deep links work.

## Project map

- `src/domain/` — canonical organisation, simulation, and challenge contracts and pure logic
- `src/data/` — reviewed learning content, challenge definitions, and built-in cases
- `src/features/` — route-level UI for learning, studio, simulations, challenges, cases, and visualizations
- `src/lib/persistence/` — IndexedDB documents, snapshots, and challenge attempts
- `scripts/` — content and scenario integrity validators
- `e2e/` — Playwright exit-gate journeys
- `docs/` — architecture decisions, content guidance, provenance, crosswalks, and implementation status

Imported organisation files are validated before use. The application does not send user documents or challenge responses to a server.
