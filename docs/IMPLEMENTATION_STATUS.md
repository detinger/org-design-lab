# Implementation Status

**Last updated:** 2026-11-27
**Current phase:** Learn / Cases / Reference refocus complete (see docs/IMPROVEMENT_PLAN.md §9); dual-host deployment pending

---

## Phase 0 — Research, normalization, repo governance

### Completed
- [x] PLAN.md and STYLE.md placed at repo root (copied from TEMP/)
- [x] `package.json` updated: removed Tailwind, @google/genai, express, better-sqlite3, motion; added react-router-dom, zustand, zod, cytoscape, recharts, idb, minisearch, vitest, playwright, testing-library
- [x] `tsconfig.json` strict mode enabled (`"strict": true`, `"noUncheckedIndexedAccess": true`)
- [x] `vite.config.ts` cleaned up: removed Tailwind plugin, added Vitest config
- [x] `.nvmrc` set to Node 22
- [x] Deployment files: `netlify.toml`, `Dockerfile`, `Caddyfile`, `.dockerignore`
- [x] `docs/DECISIONS.md` created with ADR-001 through ADR-007
- [x] `docs/CONTENT_GUIDELINES.md` created
- [x] `docs/FRAMEWORK_CROSSWALK.md` created
- [x] Domain schema: `src/domain/organization/schema.ts` (TypeScript types)
- [x] Domain validation: `src/domain/organization/validation.ts` (Zod schemas)

### In Progress
- [x] Confirm framework terminology versions (Org Topologies TASKS-1/WHOLE-4, current unFIX pattern library, LeSS rules dated November 2024)

### Known Issues / Limitations
- Framework facts used in Phase 5 are recorded in `docs/PHASE5_PROVENANCE.md`; re-review when an upstream framework changes
- `package-lock.json` will be generated on first `npm install`

---

## Phase 1 — Shell, design system and routing

### Completed
- [x] CSS token system: `src/styles/tokens.css` (exact STYLE.md values), `src/styles/global.css`, `src/styles/components.css`
- [x] `src/app/theme.tsx` — ThemeProvider with light/dark/system switching, localStorage persistence
- [x] `src/app/router.tsx` — createBrowserRouter with all 9 main routes + lazy loading
- [x] `src/app/AppShell.tsx` — 232px/64px sidebar, 56px header, responsive collapse at 820px
- [x] Shared components: Button, Card, Badge, Callout, EmptyState, TabList
- [x] All 9 routes have working placeholder pages (not blank)

### Exit Gate Status
- [ ] Routes verified via `vite preview` (pending first install)
- [ ] Color/spacing matches STYLE.md tokens (pending browser check)
- [ ] Theme toggle works in both themes
- [ ] Keyboard navigation confirmed

---

## Phase 2 — Canonical model and first real editor

### Completed
- [x] `src/hooks/useOrgStore.ts` — Zustand store with undo/redo (max 50), dirty flag, save status
- [x] `src/lib/persistence/db.ts` — IndexedDB via idb: documents + snapshots stores
- [x] `src/lib/persistence/autosave.ts` — 600ms debounce autosave hook
- [x] `src/lib/io/exportImport.ts` — JSON export (file download) and import (Zod-validated)
- [x] `src/data/cases/functional-it-sample.ts` — 20-unit functional IT org with hierarchy and relations
- [x] `src/domain/organization/projections/org-chart.ts` — projectOrgChart() + projectHierarchy()
- [x] `src/components/cytoscape/CytoscapeCanvas.tsx` — Cytoscape wrapper with dagre layout, TT colouring
- [x] `src/components/ui/Dialog.tsx` + `Dialog.module.css` — accessible modal with keyboard trap
- [x] `src/features/studio/UnitDialog.tsx` — create/edit org unit form
- [x] `src/features/studio/RelationDialog.tsx` — create/edit typed relation form
- [x] `src/features/studio/StudioPage.tsx` — full canvas + toolbar (undo/redo/add/export) + inspector
- [x] `src/features/work/WorkPage.tsx` — doc list with create, load sample, import, export, delete

### Exit Gate Status
- [x] `npm test` passes (12/12)
- [x] `npm run build` succeeds
- [x] `npm run typecheck` clean

### Fixed after the fact (2026-10-24, during Phase 3)
- **IndexedDB never opened in real browsers.** `db.ts` created the `snapshots` store with a nested-array keyPath (`[['docId','snapshotId']]`), which throws during upgrade and aborts it. Every save/load/autosave silently failed; jsdom unit tests could not catch it. Fixed to `['docId','snapshotId']`; regression covered by `e2e/persistence.spec.ts`.

---

## Phase 3 — Encyclopedia and guided learning

### Completed
- [x] Encyclopedia schema (`src/domain/encyclopedia/schema.ts`), routes `/encyclopedia` and `/encyclopedia/:conceptId`, category filters, evidence-class and kind badges, related concepts
- [x] **35 articles** (29 `verified`, 6 `draft`) across classical, systems, org-design, flow/ops, culture, strategy, governance, measurement, agile
- [x] New in this pass (all `draft` / `pedagogical-example`, sources cited but not re-verified online): `it-governance`, `sociotechnical-systems`, `site-reliability-engineering`, `littles-law`, `product-operating-model`, `management-3-0`
- [x] Search via MiniSearch (`searchArticles`): title/alias/author boosting, prefix + fuzzy matching, accent-insensitive (Croatian aliases) — `src/data/encyclopedia/search.test.ts`
- [x] Two learning paths (foundations, modern-toolkits), **14 lessons**, every lesson has a quiz with per-answer explanations
- [x] Historical timeline (29 events) and compare desk (2–4 entries) on `/explore`; compare desk deep-linkable via `?tab=compare&ids=a,b,c`
- [x] Article → working example → quiz wiring: concept pages have a **Try it** panel listing registered visualizations (`src/data/visualizations.ts`), lessons/quizzes covering the concept, and a pre-filled compare link
- [x] `/studio?sample=functional-it` opens the sample organization (used by the `org-chart` visualization)
- [x] Content integrity checks (`src/data/contentChecks.ts`) shared by `content.test.ts` and `npm run validate:content`: unique ids, linked concepts/timeline/lessons/paths resolve, visualization ids registered, required sections non-empty, primary sources present, ISO review dates, summary length, quiz answer indices in range
- [x] Fact audit: removed invented "real-world" cases presented as fact (unnamed UK bank, European telecom, regional bank, security team with exact cycle times) and replaced them with labelled hypothetical scenarios; corrected the State of DevOps attribution (no longer "2013 report, 30x/200x/60x"); scoped Project Aristotle claims and noted its non-peer-reviewed status; hedged unsupported benchmark figures ("<20% flow efficiency")

### Exit Gate Status
- [x] Learner journey home → Weber/Conway/Team Topologies → compare → working diagram → quiz with correct/incorrect feedback: `e2e/learning-journey.spec.ts` passes (Chromium)
- [x] `npm test` 19/19, `npm run typecheck` clean, `npm run build` clean, `npm run validate:content` passes, `npx playwright test` 2/2
- [~] "No unsupported invention presented as fact": audited all `itExample` fields and numeric claims in articles and lessons; a full line-by-line review of mechanism/limits text against primary sources is still outstanding

### Open items / known issues
- [x] Graded challenges linked from articles (done in Phase 4 for Team Topologies / Conway concepts)
- [ ] Verify the 6 new `draft` articles against primary sources and promote to `verified`
- [x] Org Topologies current 4×4 terminology verified; legacy codes are labeled separately and never used as canonical codes
- [ ] Idea graph (Cytoscape concept network) not built — not required by the Phase 3 gate
- [x] ESLint flat config and React Hooks rules added during Phase 7; `npm run lint` and `npm run check` run normally
- [ ] Studio chunk is ~565 kB (Cytoscape); consider code-splitting later
- [ ] Phase 1 browser exit-gate items (theme toggle, keyboard nav) still not formally checked


---

## Phase 4 — Team Topologies and architecture alignment

### Completed
- [x] Model: `service` unit kind; `owns` (team → service), `depends-on` (service → service = technical dependency; team → team = blocking hand-off); Team Topologies interaction modes on `collaborates-with` / `provides-service` / `facilitates` with `interactionMode`, contract (`context`) and `activeUntil`; `ValueStream.serviceIds`
- [x] Pure analysis (`src/domain/organization/topology.ts`): service ownership, Conway alignment / socio-technical congruence, unsupported cross-team dependencies, value-stream hand-offs
- [x] Cognitive load **proxy** (`cognitive-load.ts`): visible model counts + optional self-assessment, user-adjustable weights and threshold, ±25% sensitivity classification; never uses headcount; labelled as a teaching proxy in the UI
- [x] Socio-technical diagnostics (unowned/shared services, Conway mismatches, open-ended collaboration); diagnostics now also computed on load and undo/redo
- [x] Studio: three views over one canonical model — Org chart (reporting only), Team Topologies (type shown by shape + colour, mode by line style), Architecture (services grouped by owning team, mismatches flagged); per-view saved positions, re-layout, PNG export, accessible table alternative, legend, Analysis tab, clickable diagnostics
- [x] Unit dialog: Service kind + domain, structural parent selector (reporting line kept in sync), team-type justification, load self-assessment. Relation dialog: mode labels, contract/context, active-until
- [x] E-commerce flagship case: initial component-team design + reference redesign (`src/data/cases/ecommerce-checkout.ts`); case page with live before/after indicators
- [x] Challenge engine core: schema, allow-listed pure evaluators, `gradeChallenge`; C07 (diagnosis, on-page), C12, C13, and the graded checkout redesign (Studio "Check design"); hints without penalty, model answers, reference designs, reflection notes stored locally
- [x] Fixed along the way: Cytoscape ignored CSS custom properties (team colours never rendered) — tokens are now resolved at runtime and re-resolved on theme change; Studio used undefined CSS tokens (`--fg-*`, `--bg-card`, `--bg-canvas`); canvas re-ran layout on every click; dialog `<label>`s were not associated with their controls

### Exit Gate Status
- [x] Real edits flow between reporting, Team Topologies and architecture views — `e2e/team-topologies.spec.ts`
- [x] Challenge feedback derived from model state — evaluator unit tests (reference solutions score 100, starters < 60, an alternative valid design scores 100) + e2e
- [x] Exported JSON preserves relations, team types and service ownership — unit round-trip test + e2e download check
- [x] `npm test` 44/44, typecheck clean, build clean, `validate:content` passes, Playwright 5/5

### Open items
- [x] Challenge checks are now stored as immutable `ChallengeAttempt` records in IndexedDB (added in Phase 7); graph working documents still persist independently
- [ ] Snapshots and before/after compare view (V38) not built — the case page compares two fixed documents
- [ ] Cognitive-load weights are not persisted per document
- [x] Large-graph handling now has a 500-node/499-edge validation, projection, and analysis regression (completed in Phase 9)

---

## Phase 5 — Org Topologies, unFIX and LeSS

### Completed
- [x] Canonical, additive schema fields for current/target Org Topologies mandates, strategy fit, unFIX Base/Crew/Forum/roles, LeSS products/feature teams/Requirement Areas, and MADE experiments
- [x] Accessible Org Topologies 2×2 and 4×4 views with all 16 current codes, rationale/evidence editing, goal fit, target state, and explicit unmapped state
- [x] MADE workspace with separate current/target cells, selectable stage, and editable measurable safe-to-try experiments
- [x] unFIX compound graph with Base containment, seven Crew types, ten Forum types, Governance Crew highlighting, and Chief/Captain/Chair relationships
- [x] LeSS product workspace with one Product Backlog/Product Owner/common Sprint, feature/component teams, and LeSS Huge Requirement Area views
- [x] Same-project comparison table across Team Topologies, Org Topologies, unFIX, and LeSS; missing claims show “Insufficient data”
- [x] 46-unit Nimbus case: 16 Crew identities span all 16 OT cells and remain the same identities in TT, unFIX, LeSS, and comparison views
- [x] C14–C17 graph challenges with deterministic evaluators, starter documents, and 100%-scoring reference documents
- [x] Additive schema-v1 migration of legacy `isCaptain` and `productBacklogId` aliases; cross-reference validation covers Base, product, Requirement Area, product-owner, area-owner, and experiment references

### Exit Gate Status
- [x] Unit coverage verifies all 16 OT codes, unFIX acyclic containment/governance and Crew–Forum JSON round-trip, LeSS unsupported-combination diagnostics, 46 stable unit identities, and non-corrupting Crew/product commands
- [x] Reference solutions for C14–C17 score 100; starters remain below 60
- [x] Framework terminology and modeling decisions documented from official primary sources in `docs/PHASE5_PROVENANCE.md`
- [x] Browser coverage edits a new Crew with TT/OT/unFIX fields, finds the same identity in all three views, preserves the shared backlog on export, and verifies all four Phase 5 reference challenges; full Playwright suite 13/13
- [x] Final gates: 155 unit tests, typecheck, lint, production build, content validation, and 24-scenario validation all pass

### Open items
- [ ] Large-graph performance beyond the 46-unit reference case remains part of the Phase 9 200–500-node audit
- [ ] LeSS consistency checks diagnose supported structural facts; they do not claim process conformance from a diagram alone

---

## Phase 6 — Simulation and metrics

### Completed
- [x] Seeded discrete-event flow engine (`src/domain/simulation/engine.ts`): multi-server FIFO stages, triangular/constant service times, fixed/Poisson arrivals, rework with visit cap, probabilistic routes with hand-off delays; deterministic event ordering (time, sequence); half-open measured window [warm-up, end); time-weighted queue, utilization and WIP; warnings for near-saturation, piling-up work, rework caps and small samples; `ENGINE_VERSION` in every result
- [x] Zod config validation: probabilities in [0,1], route sums ≤ 1, unique stages, valid entry stage, triangular ordering, positive capacity
- [x] Paired A/B experiments (`experiment.ts`): common random numbers, explicit `diffConfigs` changed-parameter list, multi-seed summaries (median, p10–p90 of paired deltas), binding-stage detection, JSON report with engine version, seeds, assumptions and `origin: 'simulated'`
- [x] Scenarios (`scenarios.ts`): TOC pipeline, AI bottleneck migration, and value streams generated from the canonical org model with conserved total work (only hand-offs and queueing differ)
- [x] Non-blocking, cancellable runs via Web Worker (`simulation.worker.ts`, `useExperiment`), with synchronous fallback
- [x] Graph diagnostics with origin/derivation labels (`graph-metrics.ts`): coordination links, density, degree concentration, components, broker teams (articulation points), longest blocking chain — shown in Studio's Analysis tab with a "centrality is not automatically bad" note
- [x] Simulation Lab UI: TOC lab, AI bottleneck migration, Org redesign (reference or the learner's own challenge attempt), cognitive-load threshold sensitivity; metric tiles with verdicts, utilization/queue charts (validated palette, both themes) + data tables, per-seed table, warnings, assumptions, report export

### Exit Gate Status
- [x] Identical seed → identical output for baseline and redesign (unit tests + `e2e/simulation.spec.ts` runs seed 12345 twice across a reload); changed parameters listed explicitly
- [x] Capacity at a non-bottleneck is not rewarded (unit test: Development 4 → 8 changes throughput < 0.1/day; e2e shows "no meaningful change"); capacity at the bottleneck raises throughput to demand
- [x] Metrics validate against hand-calculated fixtures (utilization, lead time, throughput, Little's law, rework, hand-off delay, overload) and hand-counted graph metrics
- [x] No hidden framework bonus: with zero hand-off delay the redesigned org is *slower* in the simulation (test)
- [x] `npm test` 74/74, typecheck clean, build clean (worker bundled separately), Playwright 8/8

### Open items
- [ ] Saved/named experiments (currently configured in the UI each time; reports can be exported)
- [ ] Coordination-load, reliability and staffing models from PLAN §7.2 not built
- [ ] Simulation results are not directly consumed by challenge graders; C10, C11 and C19 currently use fixed, documented scenario results

---

## Phase 7 — Challenge engine, cultural and classical depth

### Completed
- [x] **24 working challenges**: C01–C17, C19–C24, plus the flagship checkout redesign. C18 remains coupled to future VSM editing work rather than being shipped as a placeholder.
- [x] All 24 challenges have deterministic checks; several also include explicit self-reflection criteria. Mechanics cover classify/match, culture scenarios, model diagnosis, constrained graph redesign, experiment-and-infer reasoning, case recommendation, and evidence critique.
- [x] Inline quiz and matching renderers with multi-select support, per-criterion explanations, hints without score penalties, model answers, and local reflection notes.
- [x] `ChallengeAttempt` history in IndexedDB (database v2), best-score/completion indicators on the catalogue, and a confirmed local reset that removes checks, reflection, and the graph working copy.
- [x] Five original interactive visualizations: Schein iceberg, Competing Values Framework quadrant, Westrum comparison, span-of-control explorer, and organisation-structure gallery. All are routed through `/viz/:vizId`, linked from relevant articles, and have text/table alternatives.
- [x] Real `validate:scenarios` script now checks IDs, evaluators, rubric weights, documents, reference solutions, inline answer keys, hints, sources, and model-answer presence; related concept IDs are covered by `validate:content`.
- [x] ESLint 9 flat configuration plus React Hooks rules; removed the stale lint blocker and cleaned the pre-existing unused imports it exposed.

### Exit Gate Status
- [x] 24 fully data-backed challenges; all 24 objectively check at least one criterion, and subjective decisions remain explicitly self-assessed.
- [x] Reference graph solutions and every configured inline answer key score 100 in tests; graph starters do not already pass.
- [x] Browser coverage verifies inline grading/history/reset, all five visualization routes and controls, and 390px horizontal fit.

### Open items
- [ ] C18 (VSM) awaits the corresponding VSM editor and canonical fields; C14–C17 are complete.
- [ ] C10, C11, and C19 are deterministic scenario calculations, not yet submissions from the live simulation engine.

---

## Phase 8 — Case library, synthesis and complete content

### Completed
- [x] **13 available fictional cases** with context, strategy, workstreams, constraints, risks, symptoms, diagnostic hints, suggested experiments, discussion prompts, concept links, and inspectable canonical documents.
- [x] **Five** cases offer both guided and unguided study; **three** have complete current/reference A/B snapshots (Campus IT, E-commerce, and Platform Team Overload).
- [x] Case pages support Markdown export and print layout; experiment results support JSON export and print layout.
- [x] **Six learning paths / 30 lessons**, all with checked quiz feedback and encyclopedia links.
- [x] **82 encyclopedia entries / 76 verified**, exceeding the 75 reviewed-entry gate. Every entry has a primary source, substantial problem/mechanism/application/IT-example sections, strengths, limits, when-not-to-use guidance, and related concepts.
- [x] Current official versions reviewed for modern governance and delivery material, including ISO/IEC 38500:2024, COBIT 2019, TOGAF 10th Edition, Scrum Guide 2020, Nexus Guide 2021, EBM Guide 2024, ITIL Version 5, NIST SSDF 1.1, and NIST AI RMF 1.0 (revision pending).
- [x] Explore now includes a full 82-node concept graph with an accessible relationship table, comprehensive comparison dimensions, a deterministic framework selection guide, and a transparent templated change planner.
- [x] Selection and recommendation rules expose their match reasons, cautions, declared inputs, alternative explanation, measures, and stop conditions; no AI service or hidden model score is used.

### Exit Gate Status
- [x] Core teaching outcomes are navigable across cases, lessons, articles, graph, comparison, Studio models, challenges, and simulation.
- [x] Modern frameworks include primary-source references, explicit limitations, linked learning exercises, and working interactive examples through Studio, cases, comparison, or selection tools.
- [x] Static gates: 160 unit tests, typecheck, lint, production build, content validation, and scenario validation pass.
- [x] Browser gates: Phase 8 journeys cover case modes/A-B/export, concept graph/compare/guide/planner, six paths, reviewed threshold, and current ITIL material.

### Open items
- [ ] Six older Phase 3 entries remain explicitly `draft`; they are additional to the 76 verified entries and are not counted toward the Phase 8 reviewed threshold.
- [ ] Framework selection is a documented teaching heuristic, not evidence that a framework will succeed in a particular organization.
- [x] Phase 9 completed the accessibility, 390px, large-graph, dependency/license, CI, and local dual-host readiness audits.

---

## Phase 9 — production readiness and dual-host deployment

### Completed locally
- [x] Hardened shared hosting contracts: Netlify build/SPA/health/headers configuration and Railway-compatible multi-stage Docker/Caddy image with `PORT`, `/health`, SPA fallback, security headers, and container health check.
- [x] Added GitHub Actions gates for type checking, linting, 167 unit tests, content/scenario validators, license and visual-provenance checks, production build, bundle audit, npm advisory audit, and all targeted Playwright tests.
- [x] Added axe coverage across nine core routes in both themes, keyboard checks, mobile menu focus/Escape behavior, dialog focus trapping, chart/table alternatives, and 390px layout checks.
- [x] Corrected light-theme contrast failures and added a semantic Studio heading.
- [x] Hardened JSON imports with file/type/size/null-byte checks, collection limits, duplicate/self-reference/cycle checks, and expanded cross-reference validation while preserving schema-v1 aliases.
- [x] Added a 500-node graph regression and retained browser coverage of cancellable Worker runs.
- [x] Upgraded to Vite 8.3.5, Vitest 5.0.5, Zod 4.6.7, and compatible tooling; live npm audit reports zero vulnerabilities.
- [x] Added direct-dependency license, original-visual provenance, source-reference, and post-build secret/artifact gates.
- [x] Added deployment runbooks, a host smoke script, and the detailed checklist in `docs/PHASE9_PRODUCTION_READINESS.md`.

### Exit gate still open
- [x] Commit the Phase 9 revision to `main` (`abefa3c`).
- [ ] Tag the release revision.
- [ ] Deploy that exact revision to Netlify and Railway.
- [ ] Record both public URLs, tag/build hash, health/deep-route results, and full flagship journey results.

Phase 10 remains explicitly out of scope.

---

## Streamlining pass — 2026-11-27

Structural rework driven by `docs/IMPROVEMENT_PLAN.md`: the catalogue-style app became a case-led course.

### Completed
- [x] Navigation reduced to Home · Cases · Learn · Reference · Studio · Challenges · Simulation; `/explore` and `/work` redirect.
- [x] Hero loop wired end to end (Home → case → Studio task panel → graded redesign → simulation → debrief) with local progress (`src/lib/persistence/progress.ts`); `e2e/hero-loop.spec.ts`.
- [x] Cases: 13 → 6, all with hand-built documents (`src/data/cases/{campus-it,platform-overload,saas-startup,ai-division}.ts`) and `steps[]`; stepper UI; 7 generator-made cases deleted.
- [x] Learn: 6 paths / 30 lessons → 4 paths / 22 lessons; 16 template-generated lessons replaced by 8 hand-written ones; every lesson has a specific try-it route; progress UI.
- [x] Reference: Explore tabs merged into `/encyclopedia`; 12 core concepts surfaced; compare picker is search-based; Selection Guide and Change Planner removed (`selection.ts` deleted).
- [x] Studio: document menu, start screen, 3 core lenses + "More lenses", lens-gated unit dialog, Selected/Insights inspector, Task panel for case steps, Connect mode, double-click editing, case working copies with reset, in-app confirmations, per-document load weights, gated model answer. Fixed: `?challenge=` grading against an unrelated document.
- [x] Home rebuilt around the hero case and progress; Settings export/delete implemented.

- [x] Every case has a graded step: four new graph challenges (`campus-front-door`, `platform-as-product`, `startup-decision-rights`, `ai-accountable-design`) with four new evaluators (`noBlockingDependencyOn`, `noSharedServices`, `decisionRightsAtMost`, `unitsOfKindInsideTeam`); Nimbus gains a C15 mapping step. `valueStreamHandoffsAtMost` now fails when an unowned service hides a team on the path.

### Gate status
- [x] `npm run check` (typecheck, lint, 188 unit tests, content + scenario validation, license/provenance/bundle audits, build) passes.
- [x] Playwright: 22/22 on Chromium, including axe checks on the new routes in both themes.

### Known limitations
- Drag-to-reparent on the canvas is not implemented (Connect mode and double-click edit are).
- The simulation labs other than Org redesign do not read the learner's case documents.
- Learner progress lives in localStorage; clearing site data resets it (Settings → Delete all local data does the same deliberately).


---

## Refocus on Learn, Cases and Reference — 2026-11-27

Owner decision after the streamlining pass: Learn and Reference carry the value; Org Studio and everything built on it did not. Phases 2, 4, 5 and 6 of this ledger (editor, Team Topologies/architecture views, Org Topologies/unFIX/LeSS workspaces, simulation engine) are **retired**; their entries above are historical.

### Removed
- Org Studio, the canonical organisation model and all projections/diagnostics (`src/features/studio`, `src/domain/organization`, `src/components/cytoscape/CytoscapeCanvas`, document persistence, JSON import/export).
- Simulation Lab and engine (`src/features/simulations`, `src/domain/simulation`).
- 14 editor-based challenges (C07, C08, C12–C17, C21, C-TT and the four case-redesign challenges); 14 on-page exercises remain.
- Dependencies `recharts`, `zod`, `cytoscape-dagre`. IndexedDB v3 drops the old `documents`/`snapshots` stores.
- Old routes redirect: `/studio*` and `/work` → `/cases`, `/simulation` → `/viz/bottleneck-explorer`, `/explore` → `/encyclopedia`.

### Added / changed
- Navigation: Home · Learn · Cases · Reference.
- Cases are read-and-decide studies (brief with structure table → 3–4 decisions with verdict + feedback on every option → debrief with stated limits), 6 cases.
- Lessons embed interactives inline (`interactive` block); new deterministic Bottleneck Explorer replaces the simulation lab for TOC and AI-bottleneck teaching.
- Learn page lists the practice exercises by path; exercises are no longer a top-level section.

### Gate status
- [x] `npm run check` passes (103 unit tests, content and scenario validation, audits, build; bundle 1.4 MB, down from 2.3 MB).
- [x] Playwright 11/11 on Chromium, including axe checks in both themes on the remaining core routes.

---

## Figure system, new Studio and ModSimCompass design language — 2026-11-27

### Added
- **Figure system** ported from ModSimCompass (`src/ui/figure/`): `FigureCard` (title, caption, "As text"), walkthrough (Play/Step/Reset, reduced-motion aware), token-driven charts with data tables, and node–edge graphs laid out by elkjs **at build time** (`npm run gen:layouts` → `layouts.generated.json`; a test fails if layouts are stale). Every interactive and two new diagrams ("How a change travels", "Team types and interaction modes") render through it; lessons embed figures inline.
- **Studio** (`/studio`), Functionly-style for learners: a design holds "Current" plus proposals; units (groups, teams, roles), accountabilities and dependencies (waits for / uses as a service / collaborates). React Flow canvas with drag-to-reparent and drag-to-connect, keyboard outline and inspector, accountability matrix (gaps/overlaps), live findings with "why it matters" and concept links, compare view with measures chart, resolved/new findings and a downloadable change plan. Undo/redo, local persistence, JSON import/export, templates, and "open this case in Studio". Pure domain in `src/domain/studio/` with tests.
- **Design language** from ModSimCompass (`src/styles/msc.css`, `learn-pages.css`, `pages.css`): sidebar with nested section pages and three-way theme switch, hero, tone-coloured doors and tiles, section banners, chips, pager; UI kit (Button, Card, Badge, Callout, TabList, Dialog) restyled to match. Tone convention: Learn purple, Cases orange, Studio primary, Reference teal, Practice green.

### Notes
- elkjs (EPL-2.0) is a devDependency used only by the layout generator; the licence audit lists it as build-time-only and the bundle audit fails if it ever reaches `dist/`.

### Gate status
- [x] `npm run check` passes (124 unit tests incl. Studio domain and stored-layout test).
- [x] Playwright 14/14 on Chromium, including Studio journeys (drag/reparent/connect) and axe in both themes.
