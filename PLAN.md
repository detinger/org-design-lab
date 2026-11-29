# PLAN.md — Org Design Lab

> **Product:** Org Design Lab  
> **Type:** Case-led learning application about how IT organisations are designed and why they get stuck  
> **Audience:** University IT management students, engineering and product leaders, architects, and self-directed learners  
> **Stack:** React 19 · TypeScript · Vite · React Router · Zustand · IndexedDB (idb) · React Flow · elkjs · MiniSearch · Vitest · Playwright  
> **Deployment:** Static SPA, same build on Netlify and Railway  
> **Last updated:** 2026-11-29

---

## 0. Product principles

1. **Cases lead; theory follows.** Every framework gets introduced by a recognisable IT problem, not by its definition. Cases drive navigation; lessons and Reference fill the detail.
2. **Quality over count.** Six hand-built cases beat thirteen generated ones. Twelve core concepts with diagrams beat eighty-two equal tiles.
3. **Local-first, no account required.** Progress, Studio designs, and exercise attempts are stored in the browser. The app works completely offline after first load.
4. **Be academically careful.** Distinguish empirical findings, conceptual models, prescriptive methods, and branded frameworks. Label simulations and speculative metrics as illustrative. Show limitations, failure modes, and alternatives for every framework.
5. **Original visuals only.** No recoloured or repackaged commercial-framework diagrams. The app's figures use purpose-built SVG/React Flow notation with attribution to primary sources.
6. **Keep `npm run check` green.** Typecheck, lint, 100+ unit tests, content and scenario validation, licence/provenance/bundle audits, and the production build must pass on every significant change. `npm run test:e2e` is the browser gate.

---

## 1. Information architecture

```
Home        — continue where you left off; hero case CTA; path progress
Learn       — four paths / 22 hand-written lessons; inline figures; quizzes; progress
Cases       — six read-and-decide studies: brief → decisions → debrief
Reference   — 82 encyclopedia entries in two views: Concepts and Timeline
Practice    — 14 exercises listed under Learn (scenario, matching, reflection)
Studio      — free-form canvas for organisation design
Settings    — theme switch; delete all local data
```

Navigation: **Home · Learn · Cases · Reference · Studio**  
Settings at `/settings`. Old routes redirect: `/explore` → `/encyclopedia`, `/studio*` → `/studio`, `/simulation` → `/viz/bottleneck-explorer`.

---

## 2. Sections in detail

### 2.1 Learn

Four paths, each a coherent arc:

| # | Path | Tone |
|---|---|---|
| 1 | Foundations | Purple |
| 2 | Modern toolkits | Purple |
| 3 | Systems, culture and change | Purple |
| 4 | Flow, governance and AI | Purple |

22 lessons total. Each lesson: prose with a worked IT example → optional "try it" block linking to a figure, case or encyclopedia → quiz (2–3 questions with per-answer explanations) → mark complete. Progress (viewed, quiz score, completedAt) is stored in localStorage.

Path pages show a progress bar and a "Continue" button. Home shows the next incomplete lesson. Each path has a capstone linking to a case or challenge.

**14 practice exercises** sit under Learn: scenario, matching, and reflection types. They are reachable from lesson "try it" blocks and from the Learn index; they are not a top-level nav item.

### 2.2 Cases

Six hand-built fictional IT organisations as read-and-decide studies:

1. E-commerce checkout (hero case — component-team bottleneck)
2. Platform team overload
3. Campus IT
4. SaaS startup scaling (decision rights, founder bottleneck)
5. AI-augmented division (bottleneck displacement)
6. Nimbus (advanced, multi-lens)

Each case: a **brief** (narrative + current-structure table) → **3–4 decisions** (each option gets a verdict: strong / defensible / weak, plus reasoned feedback) → **debrief** (what changed, what the evidence cannot tell you, 2 reflection prompts, links to the 3 concepts used). Local step-completion is tracked.

Case pages use the `cs-*` CSS classes and orange tone (`--accent`).

### 2.3 Reference

82 encyclopedia entries. Two views, toggled by the Concepts / Timeline switch at the top right of every Reference page (and on individual concept pages).

**Concepts view** — 12 core concepts surfaced as gradient tiles; the full 82 as a searchable `ref-grid` filtered by one of the five streams. MiniSearch powers prefix + fuzzy search.

**Timeline view** — a full-window "map of the sciences" poster in the app's palette. Decades are columns (wider when busier); five streams are tracks. Each entry is a draggable bubble sized by connectivity. Hover for a tooltip; click to open the concept page. On narrow screens the map is replaced by a stream-grouped list.

Concept pages: summary → How it works → IT example → Limits (yellow left-border callout) → "Try it" links → Primary sources → provenance/review in a `<details>` disclosure.

Five streams: Structure & governance · People & culture · Systems & measurement · Organisation design & strategy · Agile, DevOps & AI.

Category tones: each stream has a tone class (see §STYLE.md §6).

### 2.4 Studio

A free-form canvas for organisation design. Functionly-style: a design holds a Current state plus proposals; units (groups, teams, roles), accountabilities, and dependencies.

- **React Flow canvas** with drag-to-reparent, drag-to-connect, keyboard outline, and inspector
- **Domain** in `src/domain/studio/` (pure, tested): graph model, diff, insights, layout, ops, starters, templates
- **Accountability matrix** highlighting gaps and overlaps
- **Live findings** ("why it matters" + concept links), Compare view with measures chart and change plan
- **Primitives**: generic units, Team Topologies, unFIX, matrix/project/flat patterns; container zones
- **Connection rule engine** picks the most sensible connector type, overridable in the inspector
- **Persistence**: Zustand store + localStorage; JSON import/export; undo/redo; templates
- **No account or backend required**

Studio is `tone-primary` (blue). Its route is `/studio` and deep-links accept `?case=<id>`.

---

## 3. Tech stack

| Concern | Library/tool |
|---|---|
| UI | React 19, TypeScript, Vite |
| Routing | React Router 7 (file-based, createBrowserRouter) |
| State/persistence | Zustand (progress + Studio), IndexedDB via `idb` (exercise attempts) |
| Canvas | React Flow (Studio); elkjs at build time for figure layouts |
| Search | MiniSearch (encyclopedia) |
| Testing | Vitest (unit), Playwright (e2e + axe accessibility) |
| Deployment | Netlify (`netlify.toml`), Railway (Dockerfile + Caddy) |

elkjs (EPL-2.0) is a devDependency used only by `npm run gen:layouts`. The bundle audit fails if it reaches `dist/`.

---

## 4. Content model

### 4.1 Lessons (`src/data/learning/`)

Each lesson has: `id`, `pathId`, `title`, `slug`, `estimatedMinutes`, `blocks[]`, `quiz[]`, `concepts[]`, `tryIt?`.

Block types: `paragraph`, `heading`, `callout`, `quote`, `figure`, `interactive`, `list`, `try`.

### 4.2 Encyclopedia (`src/data/encyclopedia/`)

Each entry has: `id`, `title`, `aliases[]`, `stream`, `category`, `evidenceClass` (`verified`/`draft`/`pedagogical-example`), `summary`, `mechanism`, `itExample`, `application`, `strengths[]`, `limits[]`, `whenNotToUse`, `connections[]`, `primarySources[]`, `reviewDate`.

12 entries are marked `isCore: true` and shown first with a gradient tile and "in 30 seconds" text.

### 4.3 Cases (`src/data/cases/`)

Each case has: `id`, `title`, `slug`, `industry`, `size`, `tone`, `brief` (markdown), `orgTable[]`, `decisions[]`, `debrief` (markdown), `concepts[]`.

Each decision has: `question`, `options[]` where each option has `text`, `verdict` (`strong`/`defensible`/`weak`), `feedback`.

### 4.4 Exercises / challenges (`src/data/scenarios/`)

14 challenges: `id`, `title`, `kind` (`classify`/`match`/`reflection`/`scenario`), `pathId`, `lessonId?`, `rubric[]`, `questions[]`.

Deterministic evaluators in `src/domain/challenges/`. Attempts stored in IndexedDB.

### 4.5 Figures (`src/data/figures.ts` + `src/ui/figure/`)

Registered figures: span of control, structure gallery, Schein iceberg, Westrum comparison, Bottleneck Explorer, two step-by-step diagrams (how a change travels, Team Topologies team types).

Every figure has an "As text" table alternative. Graph figures use pre-computed layouts (`src/ui/figure/graph/layouts.generated.json`); run `npm run gen:layouts` after changing `graphDefs.ts`.

---

## 5. Quality gates

### Static gate (`npm run check`)

- `npm run typecheck` — TypeScript strict mode
- `npm run lint` — ESLint 9 flat config + React Hooks rules
- `npm test` — Vitest unit tests (domain, evaluators, content integrity, stored layouts)
- `npm run validate:content` — unique IDs, resolved cross-references, required fields, ISO review dates, summary length
- `npm run validate:scenarios` — IDs, evaluators, rubric weights, reference solutions, answer keys, hints, sources
- `npm run build` — production Vite build
- Post-build: licence audit (elkjs flagged as build-only), provenance check, bundle scan for secrets/artefacts

### Browser gate (`npm run test:e2e`)

Playwright on Chromium. Covers: hero loop, all core routes, axe accessibility in both themes, 390px mobile layout, lesson progress persistence, case steps, timeline map, Studio journeys.

---

## 6. File layout

```
src/
  domain/
    challenges/     — evaluators, gradeChallenge, rubric types
    studio/         — graph model, diff, insights, layout, ops, starters, templates (pure, tested)
  data/
    learning/       — paths, lessons
    encyclopedia/   — entries, search
    cases/          — the six cases
    figures.ts      — figure registry
  features/
    home/           — HomePage
    learning/       — LearnPage, PathPage, LessonPage
    cases/          — CasesPage, CasePage
    encyclopedia/   — ReferenceTabs, ConceptPage, timeline map
    studio/         — StudioPage, StudioEditor, canvas, inspector, panels
    challenges/     — PracticePage, ChallengePage
    visualizations/ — VizPage (figures and interactive tools)
  ui/
    figure/         — FigureCard, walkthrough, charts, graph layouts
  styles/           — tokens.css, global.css, msc.css, learn-pages.css, pages.css
  lib/
    persistence/    — IndexedDB exercise attempts, localStorage progress
  app/
    router.tsx      — createBrowserRouter
    AppShell.tsx    — sidebar, drawer, theme
    theme.tsx       — ThemeProvider
scripts/            — content/scenario validators, layout generator, audits
e2e/                — Playwright exit-gate journeys
docs/               — DECISIONS.md, CONTENT_GUIDELINES.md, FRAMEWORK_CROSSWALK.md,
                       RELEASE_CHECKLIST.md, FRAMEWORK_SOURCES.md
```

---

## 7. Deployment

Both targets serve the same `dist/` output. No runtime variables or secrets. Never put a secret in a `VITE_*` variable.

**Netlify** — `netlify.toml`: Node 22.12, `npm run build`, publishes `dist`. First rewrite preserves `/health`; final `200` rewrite sends all unknown paths to `index.html`.

**Railway** — root `Dockerfile`: Node 22.12 build stage + Caddy serving `dist` on `PORT` (default 3000). Health path `/health`. No application variables required.

Smoke test after deploy: `BASE_URL=https://your-host npm run smoke:host`.  
Full manual journey in `docs/RELEASE_CHECKLIST.md` before tagging a release.

---

## 8. Out of scope

- Backend, accounts, AI services, real-time collaboration
- HRIS, payroll, live organisational surveillance, performance scoring
- Proprietary-framework certification
- New frameworks, additional Studio primitives, or additional encyclopedia entries beyond the current 82 — the problem is "too much", not "too little"
