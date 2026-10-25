# Architecture Decision Records

## ADR-001: Canonical organization model normalization

**Decision:** The `OrganizationDocument` uses a single normalized list of `OrgRelation` objects for all relationships, including reporting lines. The `OrgUnit.parentId` field is a convenience shorthand for the most common containment case (structural parent), but formal reporting authority is represented exclusively as `OrgRelation` with `kind: 'reports-to'`. Views must not derive reporting from `parentId` alone.

**Why:** Storing both `parentId` and separate `reports-to` relations risks divergence. The relation-first model supports the multi-lens comparison requirement—a team may report to one unit but have a different service owner, which cannot be expressed with a single parent reference.

**How to apply:** When creating a unit with a parent, a `reports-to` relation is automatically generated. Projections use relations, not `parentId`.

---

## ADR-002: Snapshot storage strategy

**Decision:** Named snapshots are stored in IndexedDB under a separate object store (not embedded in the document), referenced by `snapshotId`. The `OrganizationDocument.snapshots` field holds only lightweight metadata (id, name, createdAt). Full snapshot data is loaded on demand.

**Why:** Embedding full snapshots in the document causes recursive size explosion and slows IndexedDB writes on every autosave.

**How to apply:** `docs/IMPLEMENTATION_STATUS.md` must confirm IndexedDB schema version and store names before implementing persistence.

---

## ADR-003: No Tailwind CSS — CSS Modules + CSS variables

**Decision:** The application uses CSS custom properties (matching STYLE.md exactly) in `src/styles/tokens.css` plus CSS Modules for component-scoped styles. No utility-first CSS framework.

**Why:** The BPMN Studio design language is specified as exact CSS variable names. Tailwind would require mapping every token to a class, losing the direct relationship between STYLE.md and implementation, and risks visual drift.

**How to apply:** Always define `var(--token-name)` styles in `.module.css` files. Never use Tailwind classes. Global utility classes (`sr-only`, `visually-hidden`) live in `global.css`.

---

## ADR-004: React Router for all navigation

**Decision:** All routes use `react-router-dom` with `createBrowserRouter`. There is no client-side tab-switching state for main navigation. Each section is a real route with a URL.

**Why:** Deep-linkable URLs are required (encyclopedia articles, challenges, studio views). The plan explicitly lists routes like `/encyclopedia/team-topologies` and `/studio/:id`.

**How to apply:** The `src/app/router.tsx` file owns the route tree. Lazy loading is applied per feature route bundle.

---

## ADR-005: Framework terminology disambiguation

**Decision:** Org Topologies content uses current (2026) terminology (`TASKS-1` through `WHOLE-4`). Where lecture slides use legacy codes (`Y0`, `C3`, etc.), a "Terminology changed" callout explains the mapping. The two systems are never silently mixed.

**Why:** Section 1.2 of PLAN.md requires implementing current terminology with explicit legacy notes. Students may encounter both in their course materials.

**How to apply:** Every Org Topologies cell, tooltip, and exported JSON uses the current codes. Legacy codes appear only in explanatory content; they are not stored as canonical mappings.

---

## ADR-006: Single Recharts as the primary chart library

**Decision:** `recharts` is the primary chart library. `visx` is not installed. SVG is used directly for fixed-coordinate concept diagrams (iceberg, Cynefin, VSM).

**Why:** The plan says "choose ONE primary library." Recharts is simpler to use with React and supports accessible data tables alongside charts more easily than visx.

**How to apply:** All quantitative charts use Recharts. Static educational diagrams use React + inline SVG. Cytoscape handles graph-topology views.

---

## ADR-007: Content data format

**Decision:** Encyclopedia articles, lessons, and challenges are stored as TypeScript objects (`src/data/encyclopedia/*.ts`) validated by Zod schemas at build time. The `validate:content` script enforces required fields and link integrity. MDX is not used in v1.

**Why:** TypeScript objects are type-checked at build time without a separate compilation step. The content schema is shared with the runtime validation layer and challenge evaluators.

**How to apply:** Every article must satisfy `ConceptArticleSchema`. The `src/data/content-index.ts` file imports all articles and challenges, enabling build-time MiniSearch indexing.

---

## ADR-008: Framework lenses are optional overlays on canonical units

**Decision:** Team Topologies, Org Topologies, unFIX, and LeSS fields are optional overlays on the same `OrgUnit` identities. No projection auto-converts one framework into another, and missing evidence is rendered as an explicit unmapped or insufficient-data state.

**Why:** The frameworks use different units of analysis and are not interchangeable taxonomies. Automatic conversion would manufacture unsupported facts and make edits in one lens corrupt another.

**How to apply:** Commands patch only their owned fields, comparison reads each overlay independently, and cross-framework tests assert that creating a Crew, mandate mapping, product, or backlog preserves unrelated reporting and relation data.
