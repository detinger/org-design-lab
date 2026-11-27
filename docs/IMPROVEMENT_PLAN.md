# Improvement Plan — from "feature-complete" to "worth using"

**Date:** 2026-11-27
**Status:** implemented 2026-11-27 (all six workstreams; see "Outcome" at the end for what differs from the proposal)

## 1. Diagnosis

The app has passed every phase gate in `PLAN.md` and still feels convoluted and low-value. The reason is structural, not cosmetic: the phases were implemented as **separate catalogues** (82 articles, 30 lessons, 24 challenges, 13 cases, 8 Studio views, 5 Explore tabs) and the **core loop the plan promised was never wired through them**:

> `Explore a theory → See a working example → Apply it to an organization → Observe consequences → Solve a challenge → Explain and compare decisions`

Concretely, as the code stands today:

| Area | What a learner actually gets | Evidence |
|---|---|---|
| **Home** | A marketing-style grid plus "Phase 2 / Phase 6 / Phase 7" badges and an "Implementation status" box. Nothing about *their* progress. | `src/features/home/HomePage.tsx:49-73,181-192` |
| **Learn** | 14 real lessons + 16 lessons stamped from a 7-block template (`situation → method → caution → same 4-step list → 1 quiz question`). No progress is saved; quiz answers vanish on navigation. Only 2 of 30 lessons link to Studio, and both go to the generic `/work` list. | `src/data/learning/expanded-paths.ts:18-37`, `src/features/learning/LessonPage.tsx:72-73` (local `useState`), `LessonPage.tsx:61` |
| **Encyclopedia** | A flat 82-card grid, then a 10-section wall of text per concept. No "30-second version", no diagram, no distinction between the 10 concepts that matter for the course and the 72 that are reference. | `EncyclopediaPage.tsx`, `ConceptPage.tsx:138-183` |
| **Explore** | Five unrelated tabs. The Compare picker is 82 pills. Selection Guide and Change Planner are the same 4-question form shown twice; the "plan" is a hard-coded paragraph (`"Run one journey for 6–8 weeks…"`) regardless of answers. | `ExplorePage.tsx:167-191`, `SelectionGuide.tsx:36,47` |
| **Cases** | 10 of 13 cases are generated from one seed: identical 4-team/4-service shape, identical boilerplate risks/symptoms/hints/experiments. Only E-commerce and Nimbus are hand-built. "Guided" mode = show/hide a hints list. | `src/data/cases/library.ts:15-60,135-153`, `CasePage.tsx:94-98` |
| **Org Studio** | Two entry points (`/work` list vs `/studio`). Toolbar of ~19 controls incl. 8 view buttons; 4–5 inspector tabs; 5 modal dialogs. The unit form has ~35 fields (a team shows ~30 at once, incl. "Assessment version"). Canvas supports only select + drag — no connect-by-drag, no reparent-by-drop, no double-click edit; a relation means picking two names from flat lists. Analysis is hedged, split across two tabs, and clicking a finding throws you out of the list. Case edits persist to the built-in sample with no reset. Model answer is one click away with no attempt. | `StudioPage.tsx:37-40,272-355`, `views.ts:8-17`, `UnitDialog.tsx`, `RelationDialog.tsx:136-147`, `CytoscapeCanvas.tsx:146-147`, `StudioPage.tsx:93-95,141-144`, `ChallengePanel.tsx:66-69` |
| **Bugs found on the way** | `/studio?challenge=X` without `?sample=` opens the last document and grades the challenge against it. Delete/import use `confirm()`/`alert()`. "Check design" rendered twice. MADE stage buttons only change a label. Cognitive-load slider weights reset on tab change. | `StudioPage.tsx:77,87,168,204,336`, `ChallengePanel.tsx:27`, `FrameworkViews.tsx:75`, `AnalysisPanel.tsx:20-21` |
| **Simulation Lab** | Powerful engine, but reachable only from its own nav entry; no lesson or case says "now run this and look at X". | `SimulationPage.tsx` |

The content is academically careful and the engine work is real. The product problem is that **nothing has a reason to be there from the learner's point of view**: every page is a list of everything, and no page tells you what to do next or why.

## 2. Principles for the redesign

1. **One hero loop, fully wired.** A learner can go case → lesson → Studio (specific doc, specific view, specific task) → diagnostic result → challenge grade → debrief without choosing from a catalogue at any step.
2. **Quality over count.** 6 excellent cases beat 13 templated ones. 10 "core" concepts with diagrams beat 82 equal cards. Templated content is removed or rewritten, not hidden.
3. **Studio answers a question or it doesn't open.** Every Studio entry carries a document *and* a task ("find the three teams blocked by Platform", "convert this component team to stream-aligned"). Bare `/studio` becomes a last resort.
4. **Progressive disclosure of frameworks.** Org chart + Team Topologies + Architecture are the default. OT / unFIX / LeSS / MADE are an "advanced lenses" group, off by default, enabled per document.
5. **Progress is visible and persistent.** Lessons completed, quizzes passed, challenges scored, cases debriefed — stored locally, shown on Home and in each path.
6. **Remove developer-facing noise from the UI.** Phase badges, implementation status, "rule score 7", "ENGINE_VERSION" strings, provenance footers belong in docs or Settings → About, not on learner screens.

## 3. Target information architecture

```
Home        — "Continue where you left off" + the hero case + progress; nothing else
Learn       — 6 paths, each lesson = read → try (Studio/viz/sim deep link) → check (quiz) → done
Reference   — Encyclopedia + timeline + concept graph + compare (merged; Explore disappears as a top-level item)
Cases       — 6–7 hand-built cases, each a mini-course: brief → diagnose in Studio → redesign → simulate → compare → debrief
Studio      — editor only; "My designs" list becomes a drawer/dropdown inside Studio, not a separate page
Challenges  — stay, but each is reachable from a lesson or case; catalogue is secondary
Simulation  — stays as a lab, but each scenario is also launched from a case step
```

Nav shrinks from 9 items to 6. `/explore` and `/work` redirect.

## 4. Workstreams

### WS1 — Hero loop end to end (do first; everything else hangs off it)

Pick **E-commerce checkout** (already the best-built case, has A/B docs, a simulation scenario and the flagship challenge) and make it the single flawless path:

1. Home → "Start: Why does every checkout change take two weeks?" (one CTA).
2. Case brief page: story, symptoms, 3 questions to hold in mind. Button: *Open the current org in Studio* → `/studio?case=ecommerce&step=diagnose&view=architecture`.
3. Studio opens with a **task panel** (replaces the generic Challenge tab): "Find the services with more than one owner. Click them." Diagnostics highlight the answer when the learner confirms.
4. Step 2: "Redesign". Starter constraints shown; `Check design` grades with the existing evaluator.
5. Step 3: "Simulate". One-click opens Simulation Lab with baseline vs *their* attempt, result tiles explained in one sentence each.
6. Debrief page: what changed, what the evidence does and does not show, 2 reflection prompts, links to the 3 concepts used (Conway, Team Topologies, TOC).
7. Progress recorded; Home shows "Case 1 of 6 complete".

Deliverable: one Playwright journey that walks all seven steps. Nothing new in the engine is needed — this is wiring and UI.

### WS2 — Org Studio: from framework showcase to task-driven editor

- **Single entry.** Delete `/work` page; move the document list into a Studio header dropdown ("Shoply — current ▾ · New · Import · Export"). Fix the Home card that currently points to `/work`.
- **Empty state with intent.** Bare `/studio` shows three cards: *Start from a case*, *Blank org (org-chart only)*, *Import JSON*. No empty canvas.
- **Views: 3 default + advanced group.** Tab strip shows `Org chart · Teams & interactions · Services & ownership`. A "More lenses" menu exposes OT / unFIX / LeSS / MADE / Compare, only when the document has `enabledLenses` set (case docs set it; blank docs don't).
- **Unit dialog split by lens.** The 464-line form becomes: Basics (name, kind, parent, headcount) always; a "Team Topologies" section when the view is TT; OT/unFIX/LeSS sections only when that lens is enabled. Target: ≤ 8 visible fields in the default case.
- **Inspector: 2 tabs.** `Selected` (properties + relations of the selected node, inline, no modal for simple edits) and `Insights` (merged Analysis + Diagnostics, sorted by severity, each with a one-line "why this matters" and a "show me" that selects the nodes).
- **Direct manipulation.** Drag a team onto another to reparent; drag between nodes to create a relation with a type picker popover. Dialogs remain for advanced fields.
- **Task panel** (from WS1) is the fourth element: present only when `?case=` or `?challenge=` is set; collapsible. Hints stay free; the model answer unlocks only after a first "Check design".
- **Case working copies.** Opening a case never mutates the built-in document: it creates `case-<id>-attempt`, with a visible "Reset to case start". `?challenge=` without a source document is an error state, not a silent fallback to the last doc.
- **Insights that stay put.** Clicking a finding selects/highlights on the canvas but keeps the Insights list open; each finding carries one "what to try" line.
- Replace `confirm()`/`alert()` with the existing `Dialog`; de-duplicate "Check design"; persist cognitive-load weights per document.
- Keep: undo/redo, autosave, PNG/JSON export, table alternative, keyboard access.

### WS3 — Cases: 6 real cases instead of 13 stamped ones

- Keep and polish: **E-commerce** (hero), **Nimbus** (advanced, multi-lens), **Platform Team Overload**, **Campus IT**.
- Hand-build two more with distinct shapes and distinct lessons: **SaaS Startup Scaling** (decision rights, founder bottleneck — 3 teams, no platform) and **AI-Augmented Division** (bottleneck displacement — pairs with the AI simulation scenario).
- Delete the 7 remaining seed-generated cases (`university-learning`, `bank-modernization`, `public-digital-services`, `video-streaming`, `hospital-scheduling`, `merger-cultures`, `multi-product-enterprise`) or move their contexts into a "Discussion prompts" appendix without pretending they are cases.
- Every case gets the WS1 step structure (`brief → diagnose → redesign → simulate/compare → debrief`), its own `symptoms`, `risks`, `hints` written for that org, and at least one graded challenge.
- Case schema gains `steps[]` with per-step Studio deep-link, task text, and completion criterion.

### WS4 — Learn: real lessons, persistent progress

- Rewrite the 16 templated lessons in `expanded-paths.ts` as real prose with the same quality as `paths.ts` (varied structure, a worked IT example, 2–3 quiz questions). If authoring time is limited, merge pairs into 8 stronger lessons rather than keep 16 thin ones.
- Add a `try` block type: `{ kind: 'try', studio: { case, view, task } | viz | simulation }` and use it in ≥ 20 of 30 lessons so "Try it" is specific, not `/work`.
- Persist `lessonProgress` (viewed, quiz score, completedAt) in IndexedDB; path page shows a progress bar and "Continue"; Home shows "Continue lesson X".
- Lesson page: sticky right-rail outline + "mark complete"; quiz moves to its own step so the page isn't a 2 000-word scroll followed by a quiz.
- Capstone per path = one case or one challenge, linked explicitly (`capstoneConceptId` today is just a concept id).

### WS5 — Encyclopedia + Explore → Reference

- Merge Explore into Encyclopedia as sub-views: `Articles · Timeline · Graph · Compare`. Drop Selection Guide and Change Planner from the UI (keep `selection.ts` for possible reuse in case debriefs); they are templated outputs that read like advice.
- Mark ~12 **core concepts** (the ones lessons and cases depend on) and show them first, with a one-paragraph "in 30 seconds" and a diagram (Team Topologies, Conway, TOC, Cynefin, Schein, CVF, Westrum, DORA, Mintzberg, VSM, Org Topologies, Little's law). The remaining 70 stay searchable under "All".
- Concept page: collapse to summary + "How it works" + "IT example" + "Limits" by default; expand the rest. Move "Try it" above the fold. Move provenance/review footer to a small `ⓘ` popover.
- Compare: start from the related-concept triple with a "+ add" search box; never render 82 pills.
- Graph: open centred on the current concept with 1-hop neighbours; "expand" on click.

### WS6 — Home, nav, and cleanup

- Home = Continue (lesson/case/challenge last touched) · Hero case CTA · Progress strip (paths %, cases done, challenges best) · 3 featured core concepts. Remove phase badges, timeline preview, implementation status.
- Nav: `Home · Learn · Reference · Cases · Studio · Challenges · Simulation`. Settings keeps About (version, bibliography, provenance, local-data tools).
- Remove developer vocabulary from learner screens ("rule score", "ENGINE_VERSION", "origin: simulated" labels become a single footnote "Simulated result — see assumptions").

## 5. Sequencing and effort

| Order | Workstream | Why this order | Rough size |
|---|---|---|---|
| 1 | WS1 hero loop | Proves the product loop; informs every other decision | 1–2 weeks |
| 2 | WS2 Studio | Largest source of "convoluted"; WS1 needs the task panel | 2 weeks |
| 3 | WS6 Home/nav | Cheap, immediately visible | 2–3 days |
| 4 | WS3 Cases | Content-heavy; reuses WS1 step structure | 1–2 weeks writing |
| 5 | WS4 Learn | Content-heavy; progress store is small | 1–2 weeks writing + 3 days code |
| 6 | WS5 Reference | Mostly UI restructuring; lowest risk | 1 week |

Each workstream keeps `npm run check` and the e2e suite green; existing tests for evaluators, engine, validation and content integrity stay as-is. New tests: hero-loop journey, lesson-progress persistence, Studio lens gating, case-step navigation.

## 6. What this deliberately does *not* do

- No new frameworks, articles, or Studio views. The problem is too much, not too little.
- No backend, accounts, or AI. Progress stays local (IndexedDB), as per `PLAN.md` §0.7.
- No visual redesign of tokens/typography. `STYLE.md` stays the source of truth.

## 7. Open decisions for the owner

1. Delete the 7 templated cases outright, or keep them as "discussion-only" prompts without Studio documents?
2. Rewrite the 16 templated lessons as 16, or consolidate to 8 stronger ones?
3. Are OT / unFIX / LeSS / MADE needed in the first course run, or can they be hidden behind "advanced lenses" entirely until a later module?

## 8. Outcome (2026-11-27)

Decisions taken on the three open questions: the 7 templated cases were deleted; the 16 templated lessons were consolidated into 8 hand-written ones in two paths; OT / unFIX / LeSS / MADE are hidden behind a "More lenses" switch that turns itself on only for documents that already carry that data (Nimbus, the Phase 5 challenges).

What shipped, by workstream:

- **WS1 hero loop** — Home → e-commerce case → Studio task panel (diagnose) → graded redesign → Simulation Lab with the learner's own copy preselected → debrief → "Continue where you left off" on Home. Covered by `e2e/hero-loop.spec.ts`.
- **WS2 Studio** — document menu replaces `/work`; start screen with three intents; 3 core lenses + "More lenses"; unit dialog gated by lens with secondary fields collapsed; `Selected` + `Insights` inspector (findings stay open when clicked); Connect mode and double-click editing; case working copies with reset; `?challenge=` without a source document is an explicit error, not a fallback; in-app dialogs instead of `confirm()`/`alert()`; load weights persisted per document; model answer unlocks after a first check.
- **WS3 Cases** — 6 cases (5 core + Nimbus), each with hand-built initial/target documents of a distinct shape and a `steps[]` mini-course; `CasePage` is a stepper with local progress.
- **WS4 Learn** — 4 paths / 22 lessons; every lesson has a specific "try it"; progress bars, continue buttons, completion with quiz score.
- **WS5 Reference** — Explore merged into `/encyclopedia` tabs (Articles with 12 core concepts · Timeline · Concept graph · Compare with a search picker); Selection Guide and Change Planner removed; concept page reordered with "Try it" after Limits.
- **WS6 Home/nav** — 6-item nav; Home shows the hero case, progress and continue pointer; phase badges and implementation-status box removed; Settings gains working export/delete.

Follow-up (same day): every case now has a graded step — four new case-redesign challenges plus a C15 mapping step for Nimbus.

Not done / deferred: drag-to-reparent on the canvas (Connect mode and double-click shipped instead); the Simulation Lab is still reached by its own nav item as well as from case steps; lesson quizzes are inline rather than a separate step.

## 9. Refocus (2026-11-27, later the same day)

After using the streamlined version, the owner's verdict was: Learn and Reference are good; Org Studio and the things built on it add no real value. Diagnosis: a modelling tool only pays off once the learner already knows what to look for, and its output (hand-off counts, congruence percentages on toy graphs) was thinner than what the lessons already explain. Decision: remove Studio, the graph challenges and the Simulation Lab; turn cases into read-and-decide studies; embed the small purpose-built interactives in lessons. See `docs/IMPLEMENTATION_STATUS.md` → "Refocus" for exactly what was removed and added.
