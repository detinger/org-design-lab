# Org Studio — evolution plan ("One Graph, Multiple Lenses")

This plan takes the strategy in [`thinking.md`](thinking.md) and turns it into concrete, incremental
steps **on top of what the Studio already is** — not a rewrite. The core idea we adopt: the organisation is
**one typed property graph**; what changes per methodology is the **view** (layout + styling), not the data.

---

## 1. Where we are today

The Studio is already a typed property graph with a free‑form canvas (React Flow / `@xyflow/react`):

- **Nodes** — 27 primitives in 4 families (`generic`, `topologies`, `unfix`, `patterns`), each with a tone
  colour, icon badge and shape — `src/domain/studio/graph.ts` (`NODE_DEF`, `NODE_TYPES_BY_FAMILY`).
- **Containers** — `CONTAINER_TYPES` (Base, Turf, Division, Enterprise, Platform, Program, Project, Circle)
  render as resizable zones with **soft nesting** (dragging a container carries the nodes inside it).
- **Typed edges** — 6 kinds (`reports-to`, `dotted-line`, `collaboration`, `service`, `facilitating`,
  `flow`), each with a distinct colour/dash; floating bezier routing that takes the shortest path and lanes
  reciprocal links apart — `floatingEdge.tsx`, `EDGE_DEF`.
- **Smart connectors** — `suggestKind(from,to)` picks the right edge kind from the two node types, tweakable
  per link.
- **Authoring lens** — a palette **filter** (`Lens = NodeFamily | 'all'`) that narrows the drawable
  vocabulary to one framework; defaults from the archetype; persisted per design.
- **Starters & case seeds** — functional, matrix, Team Topologies, unFIX, flat; `campus-it` seeded graph.
- **Export** — vector SVG / rasterised PDF / JSON, drawn from the model (so it matches the canvas).

So the *data* side already matches thinking.md's "typed property graph". The gap is entirely on the
**view / rendering** side, plus some node/edge-anatomy refinements.

---

## 2. The target (from thinking.md)

1. **Four visual primitives**: standardised **Node cards** (colour bar + corner badge, interior free),
   **nested Containers**, **typed Edges**, and **Role badges** docked *inside* nodes (not standalone).
2. **Four relationship primitives** for edges: Reporting/Authority · Value/Dependency Flow · Active
   Collaboration · Governance/Alignment (spanning bands / Forums).
3. **One Graph, Multiple Lenses** — toggle *visual views* over the same data, each with its own auto‑layout:
   - **Structural / Reporting** — top‑down tree; solid/dotted reporting lines; hide value flow.
   - **Value‑Flow** — left‑to‑right toward the customer; interaction badges (Collaboration, X‑as‑a‑Service,
     Facilitating); hide HR reporting.
   - **Holonic / Container** — nested boundary boxes (Bases, Circles, Tribes) + spanning Governance Forums.

---

## 3. Gap analysis

| thinking.md asks | Status | Where |
|---|---|---|
| Typed property graph under the hood | ✅ have | `graph.ts` |
| Node = card + colour + badge, interior free | 🟡 partial — we also lean on **shape** (box/round/pill/hex/circle) | `NODE_DEF.shape`, `CanvasNode` |
| Nested containers for boundaries | ✅ have | `CONTAINER_TYPES`, soft nesting |
| Typed edges, never generic arrows | ✅ have (6 kinds) | `EDGE_DEF`, `floatingEdge` |
| Edges grouped into **4 relationship primitives** | 🟡 partial — 6 flat kinds, no grouping | `OrgEdgeKind` |
| Governance/Alignment as **spanning bands / Forums** | ❌ missing — `forum` is a node, no spanning band | — |
| **Role badges docked inside nodes** | ❌ missing — role/person/captain/steward are standalone nodes | `NODE_DEF` |
| **Lens = auto‑laid‑out view** (Structural / Value‑Flow / Holonic) | ❌ missing — our "lens" is a palette filter; layout is manual only | `CanvasEditor` |
| Tree / LR auto‑layout | 🟡 we *had* a deterministic tree layout in the old studio | `src/domain/studio/layout.ts` (`layoutTree`) |
| Opacity rule (solid = permanent, dashed/transparent = temporary) | 🟡 partial via dash styles | `EDGE_DEF` |
| Anti‑pattern overlays (bottlenecks, handoffs), cognitive‑load | ❌ missing (old studio had "insights"/findings — reusable idea) | old `insights.ts` |

---

## 4. The plan (phased, reuse‑first)

### Terminology fix (do first — it unblocks everything)
We shipped "lens" meaning *palette filter*. thinking.md uses "lens" for *view*. Rename to avoid collision:

- **Framework** (was "Lens") → the authoring vocabulary filter already built. Rename the UI label + keep the
  `GraphDoc.lens` field (or rename to `framework`).
- **View** (new) → the renderer: `Manual` (today's free canvas) · `Structural` · `Value‑Flow` · `Holonic`.

Small, mechanical; prevents a confusing double meaning.

### Phase A — Edge semantics: 4 relationship primitives (low effort, high clarity)
Keep the 6 concrete kinds but add a **relationship group** so views can reason semantically:

- `reports-to`, `dotted-line` → **Authority**
- `service`, `flow` → **Flow**
- `collaboration` → **Collaboration**
- `facilitating` → **Governance/Alignment** (and introduce a real **spanning band / Forum** edge here).

Add `EDGE_GROUP: Record<OrgEdgeKind, RelationshipGroup>` in `graph.ts`. Views filter by group (e.g. Structural
shows only Authority; Value‑Flow shows Flow+Collaboration, hides Authority). **No visual change yet** — this is
the hook the view lenses need.

### Phase B — View lenses (the heart of thinking.md)
Add a **View switcher** in the editor toolbar. Each view computes node positions and an edge filter from the
*same* `graph`, without mutating the stored manual positions (store a `view` in editor state; `Manual` uses
`node.x/y`, the others use a computed layout).

- **Structural** — reuse/adapt `layoutTree` (`src/domain/studio/layout.ts`, from the old studio) over
  Authority edges → top‑down tree; render solid/dotted reporting; dim/hide Flow edges.
- **Value‑Flow** — a simple layered left‑to‑right layout (longest‑path layering over Flow edges) → customer on
  the right; show Flow/Collaboration/Governance badges; hide Authority.
- **Holonic** — lay children inside their container's bounds (we already have soft nesting + resizable
  containers); emphasise boundaries; render Governance bands spanning their members.

**Dependency note:** `elkjs` is a **build‑time‑only** dep (EPL‑2.0; the bundle audit *fails if it reaches
`dist/`* — see README). So the runtime views must use our **own** layout code (the existing `layoutTree` + a
small LR layerer), **not** elkjs at runtime. That's fine and keeps the licence gate green.

Each view is read‑only on position (you edit in `Manual`, then "look at it" through a lens) — or, as a stretch,
"apply layout" writes computed positions back into the model.

### Phase C — Node & role anatomy (medium effort)
- **Standardise the card**: move from shape‑coding toward thinking.md's card — a **left colour bar** + corner
  **archetype badge**, interior free for name/metrics/role chips. Keep *one or two* shape cues where they add
  real meaning (container vs leaf; circle for flat), drop the rest. `CanvasNode` + `canvas.css`.
- **Role badges docked inside nodes**: make `role`, `person`, `captain`, `steward` placeable **inside** a node
  as pill chips (a `roles: string[]`/`roleChips` on `OrgNode`, rendered in the card footer) in addition to
  standalone use. This matches unFIX Chiefs/Captains and matrix functional managers.

### Phase D — Lens‑aware intelligence (optional, reuses old work)
- **Cognitive‑load / size** indicator on nodes (headcount is already on the model).
- **Anti‑pattern overlays** in the Value‑Flow view (too many hand‑offs, a bottleneck, a team on too many
  streams) — revive the old `insights.ts`/findings idea as view‑specific overlays.
- **Opacity rule**: permanent structure solid, temporary interactions dashed/translucent (partly there).

---

## 5. Reuse map (what each phase stands on)

- **A** → `graph.ts` (`EDGE_DEF`, new `EDGE_GROUP`).
- **B** → `src/domain/studio/layout.ts` (`layoutTree`, already written), `CanvasEditor` (view state + a toggle),
  `floatingEdge` (edge filtering per view), `@xyflow/react` (we already drive positions imperatively).
- **C** → `CanvasNode.tsx`, `canvas.css`, `NODE_DEF`, a small `OrgNode.roles` field.
- **D** → old `src/domain/studio/insights.ts` (findings), `NODE_DEF`/`EDGE_DEF`.
- Export (`exports.ts`) already renders from the model, so it can render whichever view is active with little
  extra work.

---

## 6. Suggested sequence

1. **Terminology fix** (Framework vs View) — 30 min.
2. **Phase A** edge groups — ~half day; invisible but foundational.
3. **Phase B1** Structural view (tree) — the single biggest payoff; proves the "lenses" thesis with existing
   `layoutTree`.
4. **Phase B2** Value‑Flow view — the most differentiated view.
5. **Phase C** card/role anatomy — polish toward the thinking.md visual grammar.
6. **Phase B3** Holonic view + **Phase D** overlays — once the pattern is proven.

Each is independently shippable and reversible.

---

## 7. Open decisions (needed before Phase B/C)

1. **Target user** (thinking.md explicitly asks): students/agile‑coaches (→ favour clarity + guided views) vs
   enterprise architects (→ favour completeness + export). The app's `.lab` framing suggests the former.
2. **Manual vs auto positions**: do views *temporarily* re‑layout (you snap back to Manual), or does "apply"
   overwrite stored `x/y`? Recommended: temporary by default, with an explicit "apply layout".
3. **Keep shape‑coding?** thinking.md argues against rigid geometry. Recommend: keep container‑vs‑leaf and the
   circle (flat) cue; replace the rest with the colour‑bar + badge card.
4. **Framework filter × View** — they're orthogonal (one filters *what you can add*, the other *how it's
   drawn*). Confirm both stay, under the clearer names.

> Bottom line: we already have the "one graph" and the primitives. The highest‑leverage next step is **Phase B —
> turn the methodology idea from a palette filter into real, auto‑laid‑out views** over that graph, built on the
> `layoutTree` we already have and without adding a runtime layout dependency.
