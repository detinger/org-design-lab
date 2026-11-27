# Org Design Lab

Org Design Lab is a local-first learning application about how IT organisations are designed and why they get stuck. It has three parts:

- **Learn** — four learning paths (Foundations, Modern toolkits, Systems/Culture/Change, Flow/Governance/AI), 22 hand-written lessons with checked quizzes and locally saved progress. Nine lessons embed an interactive model inline: span of control, structure gallery, Schein iceberg, Westrum comparison and a deterministic Bottleneck Explorer (Theory of Constraints, including AI bottleneck migration).
- **Cases** — six fictional IT organisations as read-and-decide studies: a brief with the current organisation as a table, 3–4 decisions where every option gets a verdict (strong / defensible / weak) and reasoned feedback, and a debrief that states what the analysis cannot tell you.
- **Studio** — model today's organisation and one or more proposals; drag to change reporting lines or record who waits for whom; accountability matrix; live findings; compare view with a change plan. Any case opens in Studio as "today".
- **Reference** — 82 encyclopedia entries with primary sources, limits and misconceptions; 12 core concepts surfaced first; historical timeline; concept graph; side-by-side comparison.

Fourteen practice exercises (scenario, matching and reflection) are linked from Learn. The application is static and works without an account, backend, API key or AI service; progress and exercise attempts are stored in the browser.

See [`docs/IMPLEMENTATION_STATUS.md`](docs/IMPLEMENTATION_STATUS.md) for status and [`docs/IMPROVEMENT_PLAN.md`](docs/IMPROVEMENT_PLAN.md) for why the app is shaped this way.

## Technology

- React 19, TypeScript, Vite, and React Router
- Zustand (persisted progress) and IndexedDB (`idb`) for exercise attempts
- React Flow for the Studio canvas; elkjs (build time only) for figure layouts; Cytoscape for the Reference concept graph
- MiniSearch for encyclopedia search
- Vitest and Playwright for unit and browser coverage

## Local development

Prerequisite: Node.js 22.12 or newer (see `.nvmrc`) and npm.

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

`npm run check` runs the complete static gate: type checking, linting, unit tests, content and scenario validation, direct-dependency license review, visual-provenance review, the production build, and a post-build secret/artifact scan. `npm run test:e2e` is the browser gate.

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

The smoke script checks health, the home route, the flagship case alias, its Studio deep link, and the flagship challenge alias. Complete the manual browser journey in [`docs/PHASE9_PRODUCTION_READINESS.md`](docs/PHASE9_PRODUCTION_READINESS.md) on both deployed origins before tagging a release.

## Project map

- `src/domain/` — encyclopedia, case and exercise contracts and graders
- `src/data/` — lessons, encyclopedia entries, cases and exercises
- `src/features/` — route-level UI for home, learning, cases, reference (encyclopedia), exercises and visualizations
- `src/lib/persistence/` — IndexedDB exercise attempts and localStorage learner progress
- `scripts/` — content/scenario validators plus license, provenance, bundle, and hosted-smoke audits
- `e2e/` — Playwright exit-gate journeys
- `docs/` — architecture decisions, content guidance, provenance, crosswalks, and implementation status

The application does not send progress, answers or reflections to a server.
