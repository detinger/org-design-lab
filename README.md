# Org Design Lab

Org Design Lab is a local-first learning application about how IT organisations are designed and why they get stuck. It has four sections, in the order the sidebar lists them:

- **Learn** — four learning paths (Foundations, Modern toolkits, Systems/Culture/Change, Flow/Governance/AI), 22 hand-written lessons with checked quizzes and locally saved progress. Lessons embed interactive figures inline: span of control, structure gallery, Schein iceberg, Westrum comparison, a deterministic Bottleneck Explorer (Theory of Constraints and AI bottleneck migration), and two step-by-step diagrams — how one change travels through component teams versus a stream-aligned team, and the Team Topologies team types and interaction modes. Every figure has an “As text” equivalent. Fourteen practice exercises (scenario, matching and reflection) sit under Learn as Practice.
- **Reference** — 82 encyclopedia entries with primary sources, limits and misconceptions, in two views chosen from the Concepts / Timeline switch at the top right of every Reference page (concept pages included):
  - *Concepts* — every entry as a tile in its category colour, with search and a filter by the same five streams the timeline uses.
  - *Timeline* — a full-window map of organisation design, laid out like a “map of the sciences” poster in the app's palette. Decades run left to right as columns (wider where a decade is busier); five streams run along them as tracks — Structure & governance, People & culture, Systems & measurement, Organisation design & strategy, and Agile, DevOps & AI. Each dated concept is a bubble on its stream near its year, in its category colour, sized by how connected it is (landmark ideas are larger), with its authors and key work beside it and a thin line to the idea it most recently builds on. The map always fits the window's height; drag to pan, scroll or ⌘-scroll to zoom, hover a bubble for its summary and click to open it. Bubbles can be dragged to rearrange them for the session (“Reset layout” puts them back). On narrow screens the concepts are listed by stream instead.
- **Cases** — six fictional IT organisations as read-and-decide studies: a brief with the current organisation as a table, 3–4 decisions where every option gets a verdict (strong / defensible / weak) and reasoned feedback, and a debrief that states what the analysis cannot tell you.
- **Studio** — a free-form canvas for organisation design. Drag primitives from a palette grouped into four families — generic units (Enterprise, Division, Function, Team, Role, Person), Team Topologies, unFIX (bases, crews, turfs, roles) and matrix/project/flat patterns — onto a React Flow canvas and connect them; a lens narrows the palette to one framework. A rule system picks the most sensible connector for each link (reporting line, dotted/matrix line, X-as-a-Service, facilitating, collaboration, value flow), tweakable in the inspector; connectors float to the shortest path and lane apart when a pair is joined both ways. Container primitives (Base, Division, Platform, Circle, swimlanes…) are resizable zones that carry the nodes inside them. Every primitive explains, in the canvas and the inspector, what it is, when to use it and what to connect to. Selecting a node or connector opens the inspector; clicking empty canvas closes it. Start from a blank canvas or an archetype (functional, matrix, Team Topologies, unFIX, flat); designs are saved in the browser and download as SVG, PDF or JSON.

The application is static and works without an account, backend, API key or AI service; progress, Studio designs and exercise attempts are stored in the browser (the Settings page at `/settings` switches the theme and deletes that local data).

The visual design follows the ModSimCompass design language (shared tokens from `STYLE.md`, plus its shell, tiles, section banners and figure system). Each section has one tone: Learn purple, Cases orange, Studio blue, Reference teal, Practice green. On a desktop the sidebar names the section and lists Learn's paths, with the light/dark/system theme switch at its foot, so pages have no separate top bar; on narrow screens a top bar with a Menu button opens the sidebar as a drawer.

See [`docs/IMPLEMENTATION_STATUS.md`](docs/IMPLEMENTATION_STATUS.md) for status and [`docs/IMPROVEMENT_PLAN.md`](docs/IMPROVEMENT_PLAN.md) for why the app is shaped this way.

## Technology

- React 19, TypeScript, Vite, and React Router
- Zustand (persisted progress and Studio designs) and IndexedDB (`idb`) for exercise attempts
- React Flow for the Studio canvas; elkjs (build time only) for figure layouts
- MiniSearch for encyclopedia search
- Vitest and Playwright for unit and browser coverage

## Local development

Prerequisite: Node.js 22.12 or newer (see `.nvmrc`) and npm.

```bash
npm install
npm run dev
```

Vite prints the local URL when it starts (normally `http://localhost:5173`).

After installing or upgrading dependencies, restart the dev server. If a page shows “Invalid hook call” or a `useMemoCache` error, the dev server's dependency cache is stale: stop it, run `npm run dev -- --force`, and hard-reload the browser.

Figure layouts are computed with elkjs at build time and stored in `src/ui/figure/graph/layouts.generated.json`. After changing a graph in `src/ui/figure/graph/graphDefs.ts`, run `npm run gen:layouts` (a unit test fails while the stored layouts are out of date).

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

`npm run check` runs the complete static gate: type checking, linting, unit tests, content and scenario validation, direct-dependency license review, visual-provenance review, the production build, and a post-build secret/artifact scan. `npm run test:e2e` is the browser gate.

elkjs (EPL-2.0) is the one dependency outside the licence allow-list. It is a devDependency used only by the layout generator; `scripts/audit-licenses.mjs` lists it as build-time only, and the bundle audit fails if its code ever reaches `dist/`.

## Production build and hosting

```bash
npm run build
npm run preview
```

The static output is written to `dist/`. The two hosting targets use that same output and require no runtime variables or secrets.

### Netlify

1. Import the GitHub repository into Netlify.
2. Keep the repository root as the base directory. `netlify.toml` pins Node 22.12, runs `npm run build`, and publishes `dist`.
3. Deploy without adding environment variables. In particular, never place a secret in a `VITE_*` variable because Vite intentionally embeds those values in browser code.
4. Verify `GET /health` returns `ok`, then run `BASE_URL=https://your-site.netlify.app npm run smoke:host`.

The first Netlify rewrite preserves `/health`; the final `200` rewrite sends all other unknown paths to `index.html`, so browser-history routes refresh correctly.

### Railway

1. Create a Railway service from the GitHub repository and let Railway detect the root `Dockerfile`.
2. Generate a public domain. The image builds with Node 22.12 and serves `dist` with Caddy on Railway's injected `PORT` (falling back to 3000 locally).
3. In the service settings, set the health-check path to `/health`. No application variables are required.
4. Run `BASE_URL=https://your-service.up.railway.app npm run smoke:host`.

Railway's legacy `railway.toml`/`railway.json` Config as Code is deprecated for new services, so the portable Dockerfile remains the source-controlled deployment contract while the health path is set in the service or its current Infrastructure as Code configuration.

The smoke script checks health and that deep links into each section (a lesson path, a case, Studio opened from a case, a Reference entry, a figure) fall back to the app. Complete the manual browser journey in [`docs/PHASE9_PRODUCTION_READINESS.md`](docs/PHASE9_PRODUCTION_READINESS.md) on both deployed origins before tagging a release.

## Project map

- `src/domain/` — encyclopedia, case and exercise contracts and graders; `studio/` holds the Studio graph model, primitive taxonomy, connection rules and archetype starters (pure, tested)
- `src/data/` — lessons, encyclopedia entries, cases, exercises and the figure registry
- `src/features/` — route-level UI for home, learning, cases, studio, reference (encyclopedia, including the timeline map in `encyclopedia/ReferenceTabs.tsx`), exercises and visualizations
- `src/ui/figure/` — figure card, walkthrough, charts and build-time graph layouts (ported from ModSimCompass)
- `src/styles/` — tokens, global styles, and the ModSimCompass design layers (`msc.css`, `learn-pages.css`, `pages.css`)
- `src/lib/persistence/` — IndexedDB exercise attempts and localStorage learner progress
- `scripts/` — content/scenario validators, the figure layout generator, plus license, provenance, bundle, and hosted-smoke audits
- `e2e/` — Playwright exit-gate journeys
- `docs/` — architecture decisions, content guidance, provenance, crosswalks, and implementation status

The application does not send progress, designs, answers or reflections to a server.
