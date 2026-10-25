# PLAN.md — Org Design for IT

> **Product:** Org Design for IT (working name: **Org Design Lab**)  
> **Type:** Interactive encyclopedia, organization-design studio, simulation laboratory, and challenge-based learning application  
> **Audience:** University IT Management students, educators, engineering/product leaders, architects, consultants, and self-directed learners  
> **Stack:** Vite · React · TypeScript · Cytoscape.js · Zustand · Zod · Recharts/visx · Vitest · Playwright  
> **Deployment:** A single, static-first React SPA working on **Netlify** and **Railway** from the same repository  
> **Version:** Implementation blueprint v1.0 · October 2026  
> **Agent instruction:** **Implement this specification incrementally. Do not substitute a landing-page mockup for a functional learning/workspace application.**

---

## 0. Non-negotiable agent instructions

This file is the implementation contract. Agents should read the entire plan, the attached `STYLE.md`, and relevant lecture excerpts before coding. Treat checklist milestones as actual acceptance gates, not aspirational feature names.

1. **Build working, testable vertical slices.** Every phase must leave `npm run dev`, `npm run build`, `npm run typecheck`, `npm run test`, and the affected Playwright flows usable. No fake graphs, placeholder buttons, or decorative controls that do nothing.
2. **Teach, do, reflect.** Every primary theory or framework needs an explanation, at least one actual IT case, an editable/interactive visual where the subject permits it, an exercise, and context-sensitive feedback.
3. **Keep a single canonical organization model**, with purpose-built projections for reporting charts, dependency maps, Team Topologies, Org Topologies, unFIX, LeSS, and other lenses. A reporting line is not a service dependency; an Org Topologies position is not a team type.
4. **Be academically careful:** frameworks are situated perspectives, not proven universal laws. Separate empirical findings, conceptual theories, prescriptive methods, and branded proprietary frameworks. Label speculative metrics and simulations as *illustrative*, not objective predictions.
5. **No framework absolutism.** Show assumptions, suitability, costs, governance, limitations, failure modes, and alternatives. Users must be able to design a classical hierarchy without the UI judging it automatically inferior to a modern topology.
6. **Original visuals only** unless appropriate licenses/permissions have been checked. Do not trace, recolor, or repackage official commercial-framework diagrams. Use your own instructional SVG/Cytoscape notation and links/attribution to originals.
7. **Core functionality works completely without login, API keys, AI services, or a backend.** Save locally, export JSON/SVG/PNG, import, run challenges, and compare organization variants offline after assets have loaded.
8. **Do not depend on Netlify-only or Railway-only client APIs.** Both targets must run the same Vite build. An optional server is a *future* feature behind an adapter; do not make the initial experience depend on it.
9. **Use the attached BPMN Studio `STYLE.md` as the source of truth** for visual language. This plan adds org-design-specific colors and behavior, but does not replace the source's neutrals, typography, spacing, interaction density, or accessibility improvements.
10. **Keep a task ledger:** after every phase, update `docs/IMPLEMENTATION_STATUS.md` with shipped features, test evidence, incomplete items, changed assumptions, and next steps. Never silently declare a phase complete.

### Product north star

A student should be able to start with a functional IT department, observe dependency and handoff problems, redesign it through several classical or modern approaches, compare the *trade-offs* under specified conditions, run an illustrative flow simulation, and defend a contextual choice using evidence and vocabulary from the encyclopedia.

**Core loop:** `Explore a theory → See a working example → Apply it to an organization → Observe consequences → Solve a challenge → Explain and compare decisions`.

### Out of scope for first release

Do not build a generic HRIS, payroll/staff database, live organizational surveillance system, real employee performance scorer, proprietary-framework certification system, multiplayer real-time collaboration, complex server infrastructure, AI-agent orchestration, or BPMN process-modeling replacement. Later integrations can link to BPMN Studio and Process Mining Lab via explicit exports; do not embed unrelated editors now.

---

## 1. Pedagogical source of truth and fact handling

### 1.1 User-supplied course materials

| Input | Exact role in this product | What to extract | Important treatment |
|---|---|---|---|
| `Moderni pristupi menadžmentu u IT-u.pdf` (70 pages) | Primary modern-management syllabus | Knowledge work; complexity; Senge/Meadows/Ashby/Beer; Conway; Cynefin; Lean/TOC; Agile/DevOps/SRE; DORA; Team Topologies, unFIX, Org Topologies; self-management; OKR; Beyond Budgeting; Wardley; governance; people, culture, AI | Preserve the lecture's systems-thinking perspective and critical reflection; reconcile externally updated terms transparently |
| `Organizacijska kultura.pdf` (17 pages) | Culture encyclopedia, diagnostics and intervention labs | Definition, visible/invisible manifestations, clan/hierarchy/adhocracy/market cultures, internal/external factors, culture change | Use as cultural context, not as a deterministically measured property of org charts |
| `Organizacijska kultura(1).pdf` (17 pages) | Duplicate version of same culture slides | Check whether content differs, otherwise deduplicate | Do not make two duplicate learning modules |
| `STYLE.md` | Visual design system, interaction grammar and app-shell reference | Tokens, density, charts, dialogs, light/dark mode, navigation, typography | Follow exactly unless a requirement is explicitly marked as a domain-specific extension |

Lecture anchors for content developers: modern approaches pp. 4–18 (why/systems), 20–30 (Lean and Agile), 32–37 (DevOps/SRE/platform), 39–46 (structural approaches), 48–58 (strategy/governance/metrics/culture), 60–65 (AI, synthesis, critical questions). Culture slides pp. 2–11 contain the core culture material; pp. 9–10 contain useful examples of layers and visual/cultural signals.

**Source fidelity:** distinguish `lecture-derived` content from `primary-source-verified` content and from new `pedagogical-example` content in the content metadata. Historical quotations, diagrams, data points, edition numbers, and licensing must be reviewed before publication. Some course slides present time-sensitive terminology or claims; do not silently transform them into permanent facts.

### 1.2 Current authoritative framework verification — October 2026

Check official sources when seeding/updating encyclopedia pages:

- Team Topologies — https://teamtopologies.com/key-concepts/ — **four fundamental team types** and **three interaction modes**; see also reuse terms at https://teamtopologies.com/use-of-team-topologies-materials .
- Org Topologies — https://www.orgtopologies.com/mapping , https://www.orgtopologies.com/glossary , https://www.orgtopologies.com/topologies , https://www.orgtopologies.com/made — current 2×2/4×4 mappings, **16 archetypes**, skills/work mandates, Resource/Delivery/Adaptive, and MADE (*Map, Assess, Design, Elevate*).
- LeSS — https://less.works/less/framework and https://less.works/less/rules — single-product organizational design, Basic LeSS and LeSS Huge, and applicable rules.
- unFIX — https://unfix.com/base-types , https://unfix.com/governance-crew , https://unfix.com/blog/the-unfix-model — Bases, Crews, Forums, governance and seven common Crew types.
- Cytoscape.js — https://js.cytoscape.org/ — graph model, compound nodes, layout, export, graph algorithms and extensibility.

**Terminology/versioning rule:** the lecture's Org Topologies slide (p. 44) shows *legacy codes* such as `Y0`, `Y1`, `A2`, `B3`, `C3`; the current official glossary identifies pre-2025 codes as legacy and uses `TASKS-1 … WHOLE-4` codes (four skills levels × four work-mandate levels). Implement **current terminology by default**, with a **“legacy notation from course slides”** note or mapping *only where authoritatively verified*. Never assert a one-to-one conversion without evidence.

### 1.3 Critical-reading approach

Every framework page should differentiate:

- **Descriptive/explanatory:** observed patterns, conceptual models, systems laws, typologies, research.
- **Prescriptive:** recommended organizing practices, operating models, frameworks.
- **Measurement:** what is observed, subjective, estimated, simulated, or externally validated.
- **Evidence quality:** peer-reviewed study, practitioner synthesis, case report, vendor statement, or hypothetical classroom scenario.
- **Known limits:** contexts where assumptions fail, effects of incentives, risks of local optimization, and potential counterevidence.
- **Trade-offs:** more local autonomy may increase alignment work; standardization can reduce variance while constraining experimentation; specialization can be necessary for scarce expertise.

Each encyclopedia article includes **“When not to use this”** and **“Connections to other theories”** sections. Avoid managerial slogans masquerading as results.

---

## 2. Product information architecture

### 2.1 Main navigation

The app has a compact left rail as in BPMN Studio, with the following groups (route-based):

| Group | Route | Contents |
|---|---|---|
| **Start** | `/` | Continue learning, featured lab, progress, scenarios, recently edited designs |
| **Learn** | `/learn` | Ordered learning paths, lessons, short demonstrations and quizzes |
| **Encyclopedia** | `/encyclopedia` | Searchable theories, thinkers, methods, models, historical timeline and concept graph |
| **Explore** | `/explore` | Framework gallery, side-by-side comparisons, application contexts, visual reference gallery |
| **Org Studio** | `/studio` | Full editable organization model with multiple views and inspector |
| **Simulation Lab** | `/simulation` | Handoffs, coordination, flow, capacity, reliability and change experiments |
| **Challenges** | `/challenges` | Guided puzzles, scenario decisions, open design missions and feedback |
| **Case Studies** | `/cases` | IT organization case library, compare before/after designs, evidence-based debriefs |
| **My Work** | `/work` | Local documents, attempts, bookmarks, achievements, JSON import/export |
| **About/Settings** | `/settings` | Theme, language, reduced motion, app version, bibliography, credits, privacy and local-data tools |

**Full screen route examples:** `/encyclopedia/team-topologies`, `/encyclopedia/taylor-scientific-management`, `/learn/organization-and-complexity`, `/studio/:id?view=dependencies`, `/challenges/feature-team-redesign`.

Use lazy-loaded routes, stable page titles, breadcrumb navigation, keyboard shortcuts, and React Router deep links. The home is a **useful teaching dashboard**, not a marketing page.

### 2.2 User journeys

**A. First-year learner:** open interactive historical timeline → compare Taylor vs human relations → load toy IT helpdesk → visualize span of control → answer a 5-item quiz → view rationale and citations.

**B. IT manager:** import or draw a functional organization → label ownership/dependencies → map Team Topologies lens → review hotspot report → create target design → compare metrics and assumptions → export presentation-ready SVG and change-plan notes.

**C. Advanced student:** inspect a product with eight component teams → compare Basic LeSS and Team Topologies approaches → change to feature teams → run seeded flow experiments → discuss likely failure conditions.

**D. Educator:** open a challenge, display a clean lecture-mode diagram, reset a scenario, share its deterministic JSON scenario code, and run challenge grading without a user account.

**E. Research-aware learner:** open a concept, trace influences and contradictions in the knowledge graph, inspect bibliography and evidence labels, and identify an unsupported causal assertion.

### 2.3 Learning paths

Each path must have prerequisites, estimated effort, short lessons, interactive checkpoints, and a capstone. Begin with six paths:

1. **Foundations of organization design:** why organizations exist; coordination; classical theory; structure; authority; specialization; context.
2. **Systems, complexity and socio-technical IT:** knowledge work; feedback; emergence; VSM; Cynefin; Conway; socio-technical joint optimization.
3. **Flow, platforms and product delivery:** Lean; TOC; Kanban; DevOps; SRE; DORA; platform as a product; value streams.
4. **Modern structural toolkits:** Team Topologies; Org Topologies; LeSS; unFIX; SAFe/Nexus/Spotify caveats; organization patterns.
5. **People, governance and culture:** Schein; Competing Values Framework; Westrum; psychological safety; decision rights; incentives; OKRs; budgeting and governance.
6. **Design in the AI era:** human–AI allocations, changing skills/mandates, AI bottleneck displacement, controls, accountability, change design.

Lesson composition: `Context → Core idea → Author(s)/historical lineage → Interactive visual → Worked IT case → Try it → Challenge → Feedback → Further reading`.

---

## 3. Encyclopedia: coverage and quality standard

### 3.1 Content types and minimum data contract

Never use anonymous one-paragraph AI-generated encyclopedia filler. Every `ConceptArticle` must contain:

```ts
interface ConceptArticle {
  id: string;                     // slug, stable
  title: string;
  aliases: string[];              // including Croatian aliases
  summary: string;                // 40–80 words, original text
  category: 'classic' | 'human' | 'systems' | 'strategy' |
            'agile' | 'it-operations' | 'org-design' | 'culture' |
            'governance' | 'measurement' | 'ai';
  kind: 'theory' | 'model' | 'framework' | 'principle' |
        'method' | 'metric' | 'person' | 'pattern';
  historicalPeriod?: string;
  authors: Array<{ name: string; role?: string }>;
  primarySources: SourceReference[];
  supplementalSources: SourceReference[];
  courseAnchors?: Array<{ document: string; pages: number[] }>;
  evidenceClass: 'research' | 'theory' | 'practitioner' |
                 'official-framework' | 'illustrative';
  sections: {
    problem: string;
    mechanism: string;
    itExample: string;
    howToApply: string;
    strengths: string[];
    limits: string[];
    comparisons: string[];
    whenNotToUse: string[];
    misconceptions: string[];
  };
  linkedConceptIds: string[];
  visualizations: string[];       // IDs of working viz recipes
  exercises: string[];            // IDs of tasks that actually run
  versionLabel?: string;          // guide/book edition or framework version
  lastReviewed: string;           // ISO date
  provenance: ('lecture-derived' | 'primary-source-verified' |
               'pedagogical-example')[];
  reviewStatus: 'draft' | 'verified' | 'needs-review';
}

interface SourceReference {
  title: string;
  authorOrOrganization: string;
  year?: number;
  url?: string;
  doi?: string;
  sourceType: 'book' | 'paper' | 'standard' | 'official' | 'lecture';
  note?: string;
}
```

All links to referenced concepts resolve, broken references fail CI, and all articles are searchable by aliases/tags. Complete at least **75 reviewed, substantial articles** before calling the encyclopedia full-release; the following coverage inventory lists **100+ candidate entries**. Tier-1 features require richer interactive content and receive priority over article count.

### 3.2 Coverage inventory — theory families

| Family | Minimum subjects and entries to seed | Example IT application / interaction |
|---|---|---|
| **Classical scientific management** | F. W. Taylor, scientific management, time/motion studies, standardization, division of labour, specialization, task decomposition, efficiency versus effectiveness | Tune roles/hand-offs in a traditional application support organization; reveal idle time, fragmentation |
| **Administrative school** | Henri Fayol, administrative principles, scalar chain, unity of command, authority and responsibility, centralization/decentralization, span of control | Edit an org tree and explore management overload vs reporting complexity |
| **Bureaucracy and formal organizations** | Max Weber, rational-legal authority, rules and procedures, hierarchy, formalization, governance controls, line/staff relationships | Compare regulated IT operations with a fast-moving startup; document justified formal controls |
| **Human relations and organizational behavior** | Elton Mayo/Hawthorne debates, Mary Parker Follett, Chester Barnard, Maslow (with caveats), Herzberg, McGregor X/Y, Likert, job characteristics, socio-technical autonomy | Diagnose a low-trust team scenario; distinguish structural issues from motivational narratives |
| **Modern management formation** | Peter Drucker, management by objectives, knowledge worker, management as a practice, Mintzberg managerial roles/structures, Chandler strategy–structure, Burns & Stalker mechanistic/organic, Lawrence & Lorsch differentiation/integration, contingency theory | Choose structures for changing environment and strategy; explore trade-offs rather than score a winner |
| **Org design fundamentals** | functional, divisional/product, geographic, customer, matrix, projectized, network, virtual, hybrid, shared services, central IT, federated IT, embedded IT, platform/product operating model, RACI/RAPID (scope caveat), decision rights, span/layers, Star Model | Swap between structure presets, inspect reporting/ownership and coordination |
| **Systems and cybernetics** | general systems theory, Bertalanffy/Boulding, Senge learning organization, mental models, feedback loops, delays, reinforcing/balancing loops, system archetypes, Meadows leverage points, Ashby requisite variety, Beer VSM S1–S5, recursion | Causal-loop editor, feedback simulations, recursive VSM overlays |
| **Complexity and decisions** | complex adaptive systems, emergence, nonlinearity, network effects, Cynefin, uncertainty, VUCA/BANI (definitions and limitations), bounded rationality, sensemaking, safe-to-fail experiments | Classify IT decisions; simulate nonlinear effects and revise a chosen response |
| **Sociotechnical, architecture and flow** | Trist & Bamforth, joint optimization, Conway's law, inverse Conway maneuver, socio-technical congruence, coupling/cohesion, modularity, bounded contexts/DDD (as related lens), team API, dependencies, cognitive load | Two linked architecture and team graphs; spot mismatch and propose redesign |
| **Lean, constraints and work flow** | Toyota/Ohno, Womack/Jones, Poppendieck, seven/eight wastes, value stream mapping, Kanban, WIP limits, Little's law (assumptions), queues and variability, Goldratt/TOC, flow efficiency | Drag cards across a flow, adjust WIP, inspect waiting and throughput |
| **Agility and scaling** | Agile Manifesto, Scrum, empiricism, Kanban method, LeSS, LeSS Huge, Nexus, SAFe, Scrum@Scale, Flight Levels, Spotify case **not** general template | Compare organization structures and consequences in a single-product scenario |
| **IT operations and service delivery** | DevOps, CALMS (interpretation), CI/CD, DORA software-delivery metrics, SRE, SLO/SLI/error budget, platform engineering, internal developer platform, DevEx, FinOps (optional), DevSecOps, ITSM, ITIL | Platform adoption and service-dependency lab; reliability budget and coordination tensions |
| **Strategic design and value** | Galbraith Star, OKR, MBO vs OKR, Beyond Budgeting, Project to Product, Flow Framework, Cagan product operating model, Wardley mapping, capability mapping, portfolio funding, outcome vs output | Assign funding and decision rights; map value chain, compare output counts vs customer outcomes |
| **Modern organization patterns** | Team Topologies, Org Topologies, unFIX, holacracy, sociocracy, Teal/Laloux, management 3.0, self-managing teams, dynamic teaming, communities of practice, guilds/chapters, coordination without middle management | Design a multi-team organization using three distinct lenses |
| **Culture and leadership** | Schein three levels, clan/hierarchy/adhocracy/market (Cameron/Quinn CVF), visible vs invisible artefacts, strong/weak, participative culture, culture change, Edmondson psychological safety, Westrum pathological/bureaucratic/generative, Kotter change model (critical use), Goodhart's law | Culture iceberg, competing-values quadrant, intervention planning and evidence check |
| **Governance and measurement** | IT governance, COBIT (versioned), ISO/IEC 38500, ISO/IEC 20000-1, TOGAF (as EA lens), DORA software delivery vs EU financial regulation (disambiguation), SPACE, DevEx, EBM, flow metrics, KPIs vs outcomes | Select governance controls and useful outcome measures without metric gaming |
| **AI and organizational design** | human–AI teams, augmented decision processes, agent-as-tool vs delegated actor, autonomy/accountability, emerging AI work mandates, AI shifting bottlenecks, oversight and escalation | Add an AI agent node with bounded mandate; explore amplification and review bottlenecks |

**Tier-1 encyclopedia pages (ship full interactive versions early):** Taylor, Fayol, Weber, Drucker, contingency theory, Mintzberg, Schein, CVF, Westrum, Senge, Meadows, Ashby, VSM, Cynefin, Conway, Lean, TOC, Kanban, DevOps, DORA, Team Topologies, LeSS, unFIX, Org Topologies, Management 3.0, product operating model, OKRs, Galbraith Star Model, psychological safety.

### 3.3 Three additional encyclopedia exploration modes

1. **Historical timeline:** chronologically inspect origins, socio-economic context, contributions and critiques; pan/zoom, filter by field and evidence category; no false precision about birth dates of concepts.
2. **Idea graph:** Cytoscape nodes = concepts/thinkers/frameworks; typed edges `influenced`, `extends`, `criticizes`, `uses`, `contrasts`, `precondition`; click to open sourced relationships. Graph navigation is optional alongside full keyboard-accessible list view.
3. **Compare desk:** select 2–4 entries and compare problem addressed, unit of design, assumptions, coordination, decision rights, risks, observed outcomes, strength of evidence, applicability to IT and canonical reading. Never rank all frameworks on a fabricated universal 0–100 score.

### 3.4 Terminology and identity resolution

English is the internal identifier language. Support **English** first and **Croatian** as a planned locale, using `en`/`hr` translation keys; use natural Croatian terms from lecture slides (e.g. *organizacijska kultura*, *sustavsko mišljenje*, *posada*) and keep framework proper names unchanged. Search should normalize accents, aliases, punctuation, upper/lower case and common spelling variants (`unFIX`, `Org Topologies`, `Team Topologies`, `LeSS`, `VSM`). Provide citation links and dated source review metadata.

---

## 4. Deep-dive framework modules (must be genuinely different)

### 4.1 Team Topologies Studio

**Model fidelity:** Team Topologies describes *team purposes and patterns of interaction*, not a generic reporting hierarchy.

- Four types: `stream-aligned`, `enabling`, `complicated-subsystem`, `platform`.
- Three interactions: `collaboration` (time-bounded joint discovery), `x-as-a-service` (explicit provider/consumer), `facilitating` (capability development).
- Each team has mission, alignment/value stream, owned services, capabilities, cognitive-load dimensions, size, autonomy/constraints, service API and consumers.
- An `Interaction` has from/to, mode, purpose, time horizon, contract/evidence, friction, direction, activation state and confidence. Collaboration is not automatically a permanent dependency.

**Interactive components:** semantic-palette nodes and labeled/differently dashed Cytoscape edges; drag to create teams; connect teams; change interaction type; show load/dependency hotspots, queue accumulations, interface contracts, scenario warnings, and before/after layouts. Add a **team cognitive-load budgeting exercise**; model cognitive load with transparent *user-adjustable proxy inputs*, never infer psychological burden from headcount.

**Challenge:** “Six component teams deliver one checkout feature with nine handoffs; restructure for faster product flow without eliminating vital security specialization.” Score coherence of value-stream ownership, dependency reasoning, platform usability, and stated assumptions.

### 4.2 Org Topologies Lab

**Distinct identity:** this is a *mandate map* and change dialogue; it does not automatically generate a reporting structure. Implement both:

- **2×2:** x = scope/completeness of **skills mandate**; y = scope of **work mandate** (outputs → outcomes). Show the official four intelligence group names in appropriately sourced legend (**Doing, Directing, Delivering, Driving**).
- **4×4:** x = `Functional`, `Multi-Skill`, `End-to-End`, `Expanding`; y = `Tasks`, `Capabilities`, `Partial Solution`, `Whole Solution`. Show codes `TASKS-1` to `WHOLE-4` using row-name plus x-level; draw all **16 cells**.
- **Topologies:** Resource, Delivery and Adaptive. Descriptions articulate optimized goal, key pattern, fit, and trade-off.
- **MADE:** Map (today's mandates) → Assess (fit to explicit strategy) → Design (target mandate map) → Elevate (candidate small experiments/katas). A context-based exercise, not an automatic “move all dots top-right.”

**Interactions:** place nodes by explicit scope selections or drag; display assumptions when mapping imported teams; show dotted target overlays and change arrows; compare strategy choices (predictability, high-flow, adaptation), information/decision lines, and proposed experiments. Offer `2×2 ↔ 4×4` with deterministic mapping, plus unclassifiable/unknown state if data are insufficient.

**Special warning:** the 2026 official terms and older lecture labels coexist in student references. Feature a “Terminology changed” educational note and version label rather than silently mixing old `Y0/C3` with new `TASKS/CAPS/PART/WHOLE`.

**Challenge:** “Map a 40-person IT vendor that optimizes utilization. Market conditions become volatile. Propose an evidence-based shift without destroying necessary compliance controls.”

### 4.3 unFIX Pattern Lab

**Distinct identity:** a *library of organizational building blocks/patterns*, not a rigid prescriptive transformation recipe.

- Base (overall value-focused domain), Crew (small team), Forum (cross-crew community), Captain/Chair/Chief (roles, not automatically the same as line managers).
- Seven common Crew types: `Value Stream`, `Platform`, `Capability`, `Facilitation`, `Experience`, `Partnership`, `Governance`.
- Four base configurations described in the lecture (integrated/aligned/loosely aligned/separate), verified against primary material prior to detailed authoring.
- A Crew can belong to one Base; a person can participate in relevant Forums. Governance Crew is conceptually distinct from other Crews. Do **not** assume all Crews are managers.

**Interactions:** visual Base as a Cytoscape compound/container node, drag Crews inside, add Forum memberships (typed graph relationships), observe the difference between reporting authority, cross-crew knowledge sharing, and delivery dependencies; validate special role constraints as guidance, not compulsory universal rules.

**Challenge:** “Transform a centralized product company into several value-focused Bases while preserving platform capabilities and coherent governance.”

### 4.4 LeSS / LeSS Huge Lab

**Distinct identity:** LeSS is a *single-product product-development organizational design*, not an arbitrary multi-team coordination graph. Basic LeSS is for 2–8 teams; LeSS Huge supports larger product organizations through requirement areas.

- One product vision/backlog, one Product Owner, one Sprint, integrated product increment, overall Definition of Done, long-lived cross-functional feature teams. Model shared ownership *visibly*.
- In LeSS Huge, introduce **Requirement Areas** and their relevant ownership structures based on official rules; do not implement fake independent departmental product backlogs and call them LeSS.
- Show shared backlog → feature teams → integrated increment; trace a feature's handoffs and capability gaps.

**Interactions:** product-level topology viewer; team-to-feature assignment; simulated backlog choices; scaling toggle only when product/organization constraints make it meaningful; explicit warnings about organizational rules and assumptions.

**Challenge:** “You have eight teams split by frontend/backend/QA and multiple team-specific queues. Propose a coherent LeSS structure, identify cross-functional gaps, and describe a safe transition.”

### 4.5 Structural comparison engine

Offer side-by-side projections of **the same modeled organization** through: Classical hierarchy, Matrix/product lines, Team Topologies, Org Topologies, unFIX, and LeSS. Mapping is **partial and many-to-many**: e.g. a team tagged `stream-aligned` may still report to a manager and may be mapped into an Org Topologies cell only after work/skills mandates are supplied.

| Distinction | Represent it as | Never conflate with |
|---|---|---|
| Reporting structure | `reports-to` edge, formal hierarchy | Service use, flow, collaboration |
| Technical dependency | `depends-on` edge between components/services | People reporting line |
| Team interaction mode | Typed time-scoped coordination edge | Role or team organizational type |
| Ownership | `owns` relation between unit and product/capability | Reporting or team size |
| Org Topologies classification | Ordinal mandate coordinates with provenance | A universal maturity rating |
| unFIX pattern | Membership and pattern tags plus forums/governance | One universal workforce database |
| LeSS constructs | Shared product entities, feature teams, sprint and requirement areas | Generic Scrum ceremonies added to any hierarchy |

Every mapping has a **confidence/review state**. Insufficient information should show `Unmapped — add ownership/mandate data`, not invented automatic classifications.

---
## 5. Org Design Studio — detailed functional specification

### 5.1 Multi-view workspace

Use the BPMN Studio editor composition: quiet top toolbar, large flexible central canvas, approximately 420 px right inspector on desktop, compact 232 px/64 px left rail; stack inspector beneath the canvas on narrow layouts. A **single organization project** supports these views:

| View | What the user manipulates | Rendering engine | Purpose |
|---|---|---|---|
| **Org Chart** | Units, roles, reporting, formal layers | Cytoscape with dagre/ELK/tree layout | See structural hierarchy and span of control |
| **Dependency Network** | Team/service/product dependencies, handoffs, direction, weight | Cytoscape.js | Reveal flow friction, bottlenecks and concentration |
| **Value Streams** | End-to-end stage chain, owning units, waits, queue capacity | SVG/React or Cytoscape + Recharts | Follow flow from request to delivered value |
| **Team Topologies** | Four team types, three interaction modes and agreements | Cytoscape custom styles | Design for fast flow and cognitive load |
| **Org Topologies** | 2×2 / 4×4 mandates, units, target arrows | Accessible HTML/SVG plot + Cytoscape overlays as useful | Diagnose strategic fit and planned elevation |
| **unFIX** | Bases, Crews, Forums, governance and memberships | Cytoscape compound nodes | Arrange modular organizational patterns |
| **LeSS** | Product, backlog, feature teams, shared increment / requirement areas | SVG + Cytoscape where graph structures help | Reason about one-product organizational design |
| **VSM** | Recursive S1–S5 functions, interactions with environment | Custom SVG backed by canonical graph | Discuss viability and governance functionality |
| **Architecture alignment** | Product/service graph versus team graph | Two synchronized Cytoscape canvases | Explore Conway alignment and mismatch |
| **Compare** | Snapshot A/B of any view; changed entities and metrics | Split-screen canvas + difference table | Make design decisions and document trade-offs |

Preserve node coordinates *per view*, because a Team Topologies map and reporting tree use different layouts. Preserve shared model entities and IDs across views. Switching view must not lose edits.

### 5.2 Primary tools and interactions

- **Create project:** blank organization, functional IT, product organization, fast-growing SaaS, university IT services, public-sector IT or a curated case.
- **Create units:** organization, division, department, team, crew, forum, product group, individual role, AI agent, service and product (with type constraints).
- **Create edges:** typed relationship palette; edge direction shown; select a source and target; keyboard-accessible creation via dialog as alternative to drag gestures.
- **Inspect and edit:** name, description, mission, ownership, seniority/reporting, headcount/capacity *only where relevant*, capabilities, technology, policies, relationships, risks and assumptions.
- **Reorganize:** reparent team, split/merge units, change type, migrate dependency, map ownership, create/remove shared service, adjust decision rights. Confirm destructive operations with preview.
- **Layout:** hierarchy, breadth-first, force-directed, grid, manual, and service/value-stream views. Run asynchronous layout on substantial graphs with a cancel option if available; preserve manual coordinates until the user chooses re-layout.
- **View controls:** pan, zoom, fit, minimize, focus-neighbors, isolate path, reveal hidden entities, overview/minimap, reset layout, search and filter by node/edge attributes.
- **History:** undo/redo through commands or reversible patches (minimum 50 steps), edit dirty indicator, autosave with debouncing, named snapshots, compare and restore a snapshot.
- **Files:** save/import/export schema-versioned JSON; export canvas PNG/SVG; print-friendly brief and optional CSV report. Warn about any dropped unsupported fields in imports.
- **Guidance:** accessible glossary tooltip for unfamiliar terms, interactive legend, per-view “What am I looking at?”, context-relevant links to encyclopedia articles and challenges.
- **Constraints:** show warnings such as a reporting cycle, dangling edge, an isolated value-stream team, or unowned product. A warning should describe consequences and rationale; it should not block legitimate unusual designs.

### 5.3 Command model

```ts
type StudioCommand =
  | { type: 'unit.create'; unit: OrgUnit }
  | { type: 'unit.update'; id: string; patch: Partial<OrgUnit> }
  | { type: 'unit.remove'; id: string; policy: 'cascade' | 'detach' }
  | { type: 'relation.create'; relation: OrgRelation }
  | { type: 'relation.update'; id: string; patch: Partial<OrgRelation> }
  | { type: 'relation.remove'; id: string }
  | { type: 'unit.reparent'; id: string; parentId: string | null }
  | { type: 'unit.split'; sourceId: string; newUnits: OrgUnit[] }
  | { type: 'unit.merge'; sourceIds: string[]; targetId: string }
  | { type: 'snapshot.create'; name: string }
  | { type: 'snapshot.restore'; snapshotId: string };

interface CommandResult {
  next: OrganizationDocument;
  inverse?: StudioCommand;
  warnings: Diagnostic[];
}
```

Use **pure command functions**, Zod validation, and a centralized store. Persist only validated serializable data; compute derived projections/metrics on demand. Never mutate Cytoscape's internal graph as the source of truth.

### 5.4 Inspector conventions

Tabs: **Overview · Relations · Capabilities · Ownership · Metrics · Notes**. The inspector should always answer: “What is this?”, “What does it own?”, “Who/what does it depend on?”, “Who makes decisions?”, and “What would changing it affect?”. Selected graph element is highlighted in both themes, with an adjacent label, not color alone.

### 5.5 AI agents as optional design participants, not autonomous decisions

For 2026-relevant AI-era scenarios, allow `ai-agent` as a unit type with:

- task/work mandate and permitted decision scope;
- human accountable owner and escalation path;
- service access and data permissions as *illustrative fields*, not live credentials;
- confidence/risk annotation, human-in-the-loop gates and expected handoffs;
- a distinction between an agent embedded in a team and a separately governed organizational actor.

Changing an AI node's responsibilities may improve one synthetic step yet shift bottlenecks to review and integration. **Never assert real labor/productivity effects from a diagram.**

---

## 6. Visualization catalogue: make learning visual, not ornamental

Every visualization below needs an explanation, at least one meaningful user control, visible results and an accessible textual/table alternative. Favor React/SVG for fixed coordinate concept diagrams, Cytoscape for networks, and Recharts or visx for quantitative plots. Do not force Cytoscape into every illustration.

| ID | Visualization | Interaction and learning outcome | Engine | Priority |
|---|---|---|---|---|
| V01 | Evolution of management thinking | Scrub time and compare overlapping schools rather than simplistic replacement | SVG/React | P0 |
| V02 | Taylor task specialization | Tune specialization and handoff delays; see utilization/lead-time tension | SVG + charts | P1 |
| V03 | Fayol/Weber authority tree | Change chain of command, authority and rule strength | Cytoscape | P0 |
| V04 | Org structure gallery | Toggle functional, matrix, product, network, divisional structures | Cytoscape | P0 |
| V05 | Span of control | Slider changes reports per manager and hierarchy layers; model assumptions shown | Cytoscape + chart | P1 |
| V06 | Differentiation/integration | Show specialist units and coordination cost | Cytoscape | P1 |
| V07 | Schein culture iceberg | Toggle observable artifacts, espoused values and assumptions; add examples | Original SVG | P0 |
| V08 | Competing Values Framework | Interactive clan/adhocracy/market/hierarchy quadrant with interpretative scenarios | Original SVG | P0 |
| V09 | Westrum culture comparison | Compare information handling, blame and learning via decisions | Cards + chart | P1 |
| V10 | Sociotechnical dual graph | Map organization and architecture, highlight interfaces | Linked Cytoscape | P0 |
| V11 | Conway/inverse Conway | Drag a team boundary, inspect architecture relationship changes | Linked Cytoscape | P0 |
| V12 | Senge feedback loop | Toggle loop polarity and time-delay annotations | SVG graph | P1 |
| V13 | Archetype: shifting the burden | Hotfix/refactoring sliders produce seeded technical-debt curves | SVG + chart | P1 |
| V14 | Meadows leverage ladder | Compare intervention points without claiming numerical certainty | SVG/cards | P1 |
| V15 | Ashby variety | Explore environment variety, regulator responses, attenuation/amplification | SVG + bars | P1 |
| V16 | Viable System Model | Click S1–S5, recurse into one operating team | SVG + graph | P1 |
| V17 | Cynefin decision guide | Place problems by context, reveal safe response patterns/ambiguity | Accessible zone chart | P0 |
| V18 | Value stream map | Change step times, wait times, rework; visualize end-to-end flow | SVG + charts | P0 |
| V19 | Theory of Constraints | Change bottleneck capacity; watch systemic versus local effect | Charts + animation | P0 |
| V20 | Little's law scenario | Adjust arrival rate/WIP and discuss steady-state assumptions | Chart | P1 |
| V21 | Kanban WIP board | Pull work, set WIP policies, simulate bottlenecks with seeded requests | React DnD | P1 |
| V22 | Scrum/LeSS comparison | Show shared product structure vs isolated team backlogs | SVG/Cytoscape | P1 |
| V23 | DevOps value flow | Model stages, handoffs, queues and feedback | SVG/Cytoscape | P1 |
| V24 | SRE error budget | Change SLO and observed incidents, calculate illustrative burn | Chart | P1 |
| V25 | Platform maturity/consumption | Show value of self-service against platform cost and cognitive load | Cytoscape + chart | P1 |
| V26 | Team Topologies network | Four types, three distinct interaction types and temporal edge changes | Cytoscape | **P0** |
| V27 | Cognitive load budget | Explicit load inputs and visible threshold sensitivity | Bars + inspector | P0 |
| V28 | unFIX Base/Crew/Forum editor | Nested Bases, Crew patterns, governance, cross-base Forums | Cytoscape compound | **P0** |
| V29 | Org Topologies 2×2 / 4×4 | Place units on mandate axes; switch levels; explain 16 cells | SVG/HTML | **P0** |
| V30 | Org Topologies MADE pathway | As-is → assessed → target → safe experiments and change arrows | SVG/React | **P0** |
| V31 | LeSS / LeSS Huge map | Shared product/teams/requirement areas | SVG/Cytoscape | P1 |
| V32 | Galbraith Star | Change strategy, structure, processes, rewards and people as linked decisions | SVG | P1 |
| V33 | OKR cause/effect caution | Distinguish outcome measures, activity and gaming scenarios | Cards/chart | P1 |
| V34 | Wardley map | Position value-chain components along evolutionary axis | SVG editor | P2 |
| V35 | VSM/Governance crosswalk | See missing S2–S5 functions, not just management layers | SVG/Cytoscape | P2 |
| V36 | Bottleneck migration after AI | Increase coding capability; test review, QA and release constraints | Chart | P0 |
| V37 | Graph analytics | Density, cut edges, betweenness, concentration and handoff path | Cytoscape + table | P1 |
| V38 | Before/after change map | Show moved units, added/removed relations, annotated trade-offs | Cytoscape + diff | P0 |
| V39 | Framework compare matrix | Select 2–4 frameworks, compare assumptions/prerequisites/limits | Table | P0 |
| V40 | Culture × structure fit | Explore context and consequences, explicitly not a validated diagnosis | Matrix + cards | P2 |

**Priority meaning:** P0 = minimum credible application, P1 = intended complete first release, P2 = later enrichment. Implement **one excellent integrated scenario with V04, V10, V26, V28, V29, V30, V36 and V38** before authoring 40 disconnected demos.

### 6.1 Visual architecture rules

- Project domain objects into Cytoscape `elements` using pure selectors; never store mutable Cytoscape element objects.
- Use `cytoscape` plus deliberately chosen, maintained plugins (e.g. `cytoscape-dagre` or `cytoscape-elk`; check version compatibility). Use `dagre` for hierarchy and compact DAGs, `breadthfirst` as fallback, `cose` for dependency networks, and explicit coordinates for diagrams such as Org Topologies 4×4.
- **Compound nodes** for containment: Teams in Departments, Crews in Bases. Prevent circular nesting and illegal cross-type containment at validation.
- Use semantic edge styles: solid `reports-to`; arrowed `depends-on`; labeled `provides-service`; separate patterns for collaboration/facilitation. Supply line style + arrowhead + legend + selectable label; do not rely solely on hue.
- Label placement, edge routing, zoom/focus, pan limits, and graph layout must remain legible in light/dark mode. Honor prefers-reduced-motion for layout animation.
- Build React accessible overlay controls and a synchronized **tabular graph explorer** for screen readers/keyboard operation. Cytoscape itself is not a substitute for an accessible DOM representation.
- Export PNG at configurable scale, SVG for diagrams where supported, JSON for reproducibility, and alt-text/summary for every major figure.
- A graph with 200–500 nodes should support filtering, progressive disclosure and thoughtful layout; never display dense unreadable “hairballs” as the sole analysis.

### 6.2 Example: quantitative visualization integrity

```ts
interface MetricObservation {
  id: string;
  label: string;
  value: number;
  unit: 'days' | 'hours' | 'count' | 'ratio' | 'percent' | 'items/day';
  origin: 'input' | 'computed' | 'simulated' | 'observed';
  derivation?: string;             // formula or algorithm ID
  uncertainty?: { low: number; high: number; method: string };
  betterDirection?: 'up' | 'down' | 'context-dependent';
}
```

Every chart uses `--chart-*` category colors but independent semantic warning/success indicators. Provide units, sampling window, scenario source, assumptions, and comparison tables. **Never equate fewer lines in a graph with measured productivity.**

---

## 7. Simulation Lab: coherent, deterministic, explainable models

### 7.1 Simulation philosophy

Use small transparent models for learning, **not** organizational predictions. Distinguish empirical metrics (user-entered observations) from generated numbers. Display assumptions next to results. Seed all random generators and test reproducibility.

The first useful model is a **discrete-event-like work-item flow simulation** implemented in TypeScript (pure simulation engine, optionally run in a Web Worker). Flow items traverse stages/teams. Each stage has capacity, service-time distribution, queue policy, rework probability and upstream/downstream dependency. Support scenarios with bursty arrivals and stable/volatile demand. The simulation should explain conditions, not silently promise accurate results for real organizations.

### 7.2 Model inventory

| Model | Controllable parameters | Outputs | Valid interpretation |
|---|---|---|---|
| **Handoff Flow** | arrivals, stage capacity, service times, waiting delays, rework, interfaces | lead time, queue, throughput, handoff count | Demonstrates bottlenecks and flow friction in a toy system |
| **Coordination Load** | units/edges, frequency, synchronous meetings, context switching estimates | coordination hours (assumption-driven), concentration | Explores how interaction design changes coordination burden |
| **Cognitive Load** | intrinsic/extraneous/germane proxy scores, platform self-service | load budget and sensitivity | Educational proxy, **not** an employee assessment or validated diagnostic |
| **Staffing/Specialization** | role allocation, learning time, demand mix, transfer penalty | under/over-capacity, wait and coverage | Shows risk of over-specialization and overgeneralization |
| **Reliability** | component SLO and dependencies, error-budget period | product-level illustrative availability | Apply independence assumption or disclose correlation limits |
| **Culture/Change friction** | training effort, adoption uncertainty, decision/communication loops | narrative scenario branches; qualitative uncertainty | Exposes change trade-offs, **not** forecasts of culture |
| **AI bottleneck migration** | coding service time reduction, review/test/deploy capacity | shifted queues, throughput and constraints | Shows system-limiting effects under explicit assumptions |
| **Monte Carlo sensitivity** | ranges/distributions for uncertain parameters | median, 10th/90th percentiles, paired scenario deltas | Shows sensitivity to assumptions; not confidence about real-world outcomes |

### 7.3 Minimal functional simulation API

```ts
interface SimulationConfig {
  id: string;
  seed: number;
  simulatedMinutes: number;
  warmupMinutes: number;
  arrivalModel: { type: 'fixed' | 'poisson'; ratePerHour: number };
  stages: Array<{
    unitId: string;
    capacity: number;
    serviceTime: { kind: 'constant' | 'triangular';
      min: number; mode?: number; max?: number };
    reworkProbability: number; // [0,1]
  }>;
  routes: Array<{ fromId: string; toId: string; probability: number }>;
  assumptions: string[];
}

interface SimulationResult {
  engineVersion: string;
  seed: number;
  completedItems: number;
  throughputPerDay: number;
  leadTime: { mean: number; p50: number; p90: number };
  stages: Array<{ unitId: string; utilization: number;
    meanQueue: number; maxQueue: number; completed: number }>;
  eventsSample: Array<{ time: number; itemId: string;
    unitId: string; kind: 'arrive' | 'start' | 'finish' | 'rework' }>;
  warnings: string[];
}
```

Use an event-priority queue or clearly explained time-step engine; test no negative durations, no event-order anomalies, arrival-count consistency, and probability bounds. For branching routes, normalize or validate route probability sums. For rework loops, cap visits per item and report when the cap is hit. Run calculations from input state in a pure worker; persist only compact summaries and seeds, not huge event logs by default.

### 7.4 Experiments and comparison

- Freeze baseline parameters, change **one or a documented group of variables**, run comparable A/B seeds; show a *paired* delta.
- Repeat across seeds only when requested; label stochastic variance; show sensitivity chart and raw results table.
- Include warmup limitation and finite-horizon bias for queue metrics.
- Example experiment: **component teams vs stream-aligned teams** should only improve if the model actually changes ownership, transfer delays, available skills or coordination; never inject a hidden framework bonus.
- Example experiment: **adding an AI coding assistant** shortens coding stage while review/test capacity remains fixed; identify new binding stage and discuss managerial consequences.
- Export an experiment report containing configuration, assumptions, engine version, before/after metrics, uncertainty and learner conclusions.

### 7.5 Analytical graph diagnostics

Compute selected, transparent graph measures with Cytoscape or pure algorithms:

- node/edge count, in-/out-degree, weakly connected components, cycles in DAG-constrained relations;
- reachable cross-team dependency paths and shortest handoff paths;
- centralization/degree concentration and broker/cut-edge warnings;
- ownership coverage, role/skill coverage and orphan/unowned product areas;
- shortest cross-team path/number of organizational crossings (not actual delivery time);
- option to view betweenness/centrality with context and warnings: **high centrality is not automatically bad**.

No universal single “Organization Health Score.” Provide **diagnostic dimensions** instead: flow, clarity, cognitive load proxy, resilience, governance and strategic fit. Explain assumptions in every dimension.

---

## 8. Challenge Engine, assessments and learning design

### 8.1 Challenge types

Implement at least **six challenge mechanics**, with repeatable attempts, hints, feedback, and optional teacher-mode reset:

| Mechanic | Example | Evaluation approach |
|---|---|---|
| Classify / match | “Match these four team missions to Team Topologies roles.” | Deterministic correct answers + explanation |
| Concept mapping | “Connect Ashby, Conway and Team Topologies with defensible relationships.” | Check required typed edges plus optional answer rationales |
| Debug the organization | “Identify circular decision escalation and unowned service.” | Compare diagnosed graph issues with scenario model |
| Constrained redesign | “Improve checkout flow with no more than six teams and a shared security specialist.” | Weighted structural constraints plus documented trade-offs |
| Experiment and infer | “Add developers to a bottlenecked release pipeline. What happens and why?” | Test changes and interpretation; reproducible engine |
| Case recommendation | “Choose a fit-for-purpose framework or hybrid; justify why.” | Rubric + checklist; self-assessed/open response where no unique answer exists |
| Culture/leadership scenario | “Choose actions after a failed deployment and explain impact on psychological safety.” | Multi-branch, reasoned outcome explanations |
| Reading-evidence critique | “Is this a research finding or a consultant's model?” | Source classification with citations |

### 8.2 Challenge contract

```ts
type ChallengeType = 'single-select' | 'multi-select' | 'matching' |
  'graph-edit' | 'model-diagnosis' | 'simulation' | 'scenario' | 'essay';

interface ChallengeDefinition {
  id: string;
  title: string;
  version: number;
  type: ChallengeType;
  difficulty: 'intro' | 'intermediate' | 'advanced';
  tags: string[];
  prerequisites: string[];
  instructions: string;
  scenarioId?: string;
  initialDocumentId?: string;
  constraints: ChallengeConstraint[];
  rubric: RubricCriterion[];
  hints: Array<{ level: number; text: string }>;
  expectedConceptIds: string[];
  sources: SourceReference[];
  timeTargetMinutes?: number;
}
interface RubricCriterion {
  id: string;
  description: string;
  weight: number;               // sum = 100
  grading: 'deterministic' | 'self-reflection' | 'teacher-review';
  evaluator?: string;           // allow-listed deterministic function ID
  rationale: string;
}
interface ChallengeAttempt {
  challengeId: string;
  challengeVersion: number;
  submittedAt: string;
  durationSeconds?: number;
  answers: unknown;
  appliedDocumentSnapshot?: OrganizationDocument;
  criterionResults: Array<{ criterionId: string;
    achieved: boolean | null; feedback: string }>;
  score?: number;               // only deterministic scored criteria
  reflection?: string;
}
```

Use a **plugin/registry of pure evaluators** (`hasStreamAlignedOwnership`, `maxReportingDepth`, `noCircularReporting`, `coversSkill`, `hasGovernanceFunction`, `scenarioThroughputImproved`, etc.). Rubrics must not require the exact sample layout to pass: multiple legitimate solutions should score.

For essays and open strategy cases, provide a transparent rubric/checklist and “compare your reasoning” model answer **without pretending AI-free automatic grading of nuanced reasoning is possible**. If a future teacher/AI grade mode is added, label it advisory and require human review for summative use.

### 8.3 Starter challenge catalogue (build at least 20)

| ID | Level | Working challenge |
|---|---|---|
| C01 | Intro | Distinguish coordination from specialization in a functional helpdesk |
| C02 | Intro | Draw a valid Fayol-style hierarchy and detect a broken chain |
| C03 | Intro | Contrast Weber bureaucracy and rule-light startup coordination |
| C04 | Intro | Select a plausible structural response under contingency theory |
| C05 | Intro | Classify visible and invisible culture indicators |
| C06 | Intro | Match clan, hierarchy, adhocracy and market scenarios |
| C07 | Intermediate | Detect a Conway mismatch between team and service graphs |
| C08 | Intermediate | Resolve unowned end-to-end customer journey |
| C09 | Intermediate | Identify Cynefin domain and next intervention |
| C10 | Intermediate | Find the system bottleneck and test a non-bottleneck investment |
| C11 | Intermediate | Change WIP policy and interpret lead-time results |
| C12 | Intermediate | Classify and connect four Team Topologies team types |
| C13 | Intermediate | Replace permanent collaboration with useful X-as-a-Service contract |
| C14 | Intermediate | Construct a plausible unFIX Base/Crews/Forums model |
| C15 | Intermediate | Map teams onto Org Topologies 4×4 with evidence from mandates |
| C16 | Advanced | Propose a MADE elevation path with safe experiments |
| C17 | Advanced | Reorganize eight component teams for a LeSS-like single-product design |
| C18 | Advanced | Apply VSM S1–S5 to a 60-person IT organization |
| C19 | Advanced | Run AI bottleneck migration experiment and write a defensible conclusion |
| C20 | Advanced | Diagnose metric gaming and recommend outcomes-based measurements |
| C21 | Advanced | Balance platform autonomy, security control and product-team flow |
| C22 | Advanced | Design for a university IT service modernization case |
| C23 | Advanced | Explain why a proposed “Spotify copy” is not contextually justified |
| C24 | Advanced | Deliver a change memo comparing hierarchy, Team Topologies and Org Topologies |

For each challenge, store `scenario`, `initial graph`, `instruction`, `rubric`, `hints`, `reasoning`, `related articles`, and `at least one alternate valid solution`. Every visible “Check design” control must run a real deterministic evaluator; “Show solution” must render a valid edited graph or explanation.

### 8.4 Scoring and progress integrity

- Progress per completed lesson/challenge; achievements for meaningful milestones, not endless points.
- Multiple-choice feedback includes *why wrong*, not merely green/red.
- Hints must not force a score penalty unless clearly stated.
- Saved progress works without account in IndexedDB; export/import progress separately from project files.
- No leaderboards for personnel or students by default, no covert telemetry, no deceptive retention mechanics.

---

## 9. Detailed scenario and case library

**Prefer realistic but fictional cases** that make an organizational problem explicit. Real named firms may be discussed as sourced historical cases with caution, dates, attribution, and no invented operational details. Each sample stores `initial organization`, `business context`, `strategy`, `work streams`, `team/service relations`, `constraints`, `risks`, `symptoms`, `ground-truth hints`, `suggested experiments`, `discussion questions`, and `source status`.

| Case | Approx. scale | Original state | What learner should test |
|---|---|---|---|
| **Campus IT Service Desk** | 20–35 staff | Functional Service Desk, Networks, Infrastructure, Applications, Security | Bureaucratic controls, self-service, skill dependencies, ownership, queues |
| **University Digital Learning Platform** | 35–60 | Separate teams for LMS, identity, content, support and integrations | Service/value-stream ownership, student journey, platform boundaries |
| **E-commerce Platform** | 80–120 | Frontend/backend/database/QA component teams | Conway mismatch, Team Topologies, platform, feature teams |
| **SaaS Startup Scaling** | 12 → 90 | Founder-centered decisions and rapidly growing silos | Span/layers, new governance, autonomy, Org Topologies, unFIX |
| **Bank Technology Modernization** | 250+ | Large shared IT delivery group with compliance oversight | Controlled autonomy, SRE, IT governance, architecture and LeSS fit |
| **Public-Sector Digital Services** | 60–140 | Projects assigned across functional departments | Policy constraints, service ownership, product vs project funding |
| **Video Streaming Company** | 100–180 | A highly specialized encoding subsystem plus product teams | Justify complicated-subsystem team rather than dogmatic generalism |
| **Hospital Scheduling IT** | 40–80 | Multiple vendors, operations, privacy and application teams | Sociotechnical design, critical dependency/reliability and governance |
| **M&A: Two IT Cultures** | 2×50 | Hierarchical legacy unit plus product-led startup | Culture claims vs observations, transition risks and integration |
| **AI-Augmented Product Division** | 60–100 | AI accelerates code; review/release capacity stays unchanged | Constraint migration, accountability, human–AI roles |
| **Platform Team Overload** | 45–100 | Central platform becomes approval bottleneck | X-as-a-Service, team APIs, golden paths, guardrails |
| **Multi-Product Enterprise** | 300+ | Product silos and shared design/security groups | Limits of one-product frameworks, federation and shared services |

**Case UX:** “Read brief” → “Inspect current design” → “Highlight symptoms” → “Make a hypothesis” → “Try a redesign” → “Run a simulation if applicable” → “Compare alternatives” → “Reflection and counterargument.” Include one worked and one unguided version for at least four cases.

### 9.1 Full flagship case — E-commerce checkout redesign

**Initial state (fictional):** 120 employees; component teams Web, API, Database, QA, Release, Security, Operations and UX; checkout flows through six delivery boundaries; a common shared backlog prioritization queue. Product leadership wants shorter customer-feature lead time with existing headcount.

**Student actions:**

1. Load initial organization and its linked product/service dependency map.
2. Highlight delivery path for “saved checkout address”; inspect owner and dependencies.
3. Identify high handoff count, shared release constraint and missing end-to-end ownership; inspect evidence, not just red flags.
4. Create 2–3 value-stream teams, keep credible specialist groups, and negotiate a platform service contract.
5. Switch to Team Topologies lens and identify `stream-aligned`, `platform`, `enabling` and possible `complicated-subsystem` usage only when justified.
6. Switch to Org Topologies and map **work and skills mandates** based on updated permissions/capabilities; compare target against strategic goal.
7. Create an alternative unFIX design with Base and Crews; discuss whether a full Base creates unnecessary duplication.
8. Examine whether single-product LeSS rules fit the scenario; redesign product ownership or explain why it is inappropriate.
9. Run baseline and redesign simulations with the **same demand and random seeds**; inspect results and sensitivity.
10. Submit recommendation: target design, 3 incremental transition steps, governance retained, top risks, metric plan, limitations of the simulation.

**Acceptance:** every switch retains a coherent canonical model, diagrams remain editable, comparisons are sourced from real project snapshots, and the learner can export a substantial A/B analysis.

---
## 10. Technical architecture — buildable Vite/React application

### 10.1 Chosen stack and reasons

| Concern | Technology | Reason / constraint |
|---|---|---|
| Frontend | **Vite + React + TypeScript** (`strict`) | Same SPA output on Netlify and Railway; fast local development |
| Routing | `react-router-dom` | Deep-linked encyclopedia, lessons, cases and studio |
| Application/editor state | **Zustand** + typed selectors, optionally Immer | Shared canonical document, undoable commands, predictable updates |
| Runtime validation | **Zod** | Versioned project schema and content validation; reject corrupted imports |
| Graphs | **Cytoscape.js** + compatible layout plugins | Compound nodes, multiple relation styles, graph algorithms, exports |
| 2D educational diagrams | **React + SVG** | Perfect fit for quadrant maps, timeline, culture iceberg, VSM diagrams |
| Metrics/charts | **Recharts** or **visx** (choose ONE primary library) | Readable bar/line/scatter and accessible metric tables |
| UI | **CSS variables + CSS Modules** or organized feature CSS | Implements attached `STYLE.md` without aesthetic drift |
| Controls/icons | **Lucide React**; vetted headless dialog/menu primitives | Consistent 16/18px outline icons and accessible overlays |
| Persistence | **IndexedDB** via `idb` or `dexie` + `localStorage` for theme | Offline-first projects, snapshots and progress; bounded sizes |
| Queries/search | Build-time search index with **MiniSearch** or FlexSearch | Local, fast encyclopedia search with aliases |
| Simulation | Pure TypeScript + optional Web Worker | Reproducible, portable, zero server cost |
| Testing | **Vitest + React Testing Library + Playwright + axe-core** | Unit, integration, accessibility and deployment-smoke evidence |
| Formatting | ESLint + Prettier + TypeScript | Consistency for multi-agent contribution |
| Docs/content | TypeScript/JSON content modules or MDX compiled at build time | Fully static cross-platform production deployment |
| Optional future | API abstraction, server/database independently deployable | No requirement for MVP; avoid runtime platform lock-in |

**Do not install BPMN.io in this app by default.** BPMN.io models business processes, while this product models organizations, responsibilities, mandates, topology and relations. If a future Process Mining/BPMN integration is requested, exchange standardized IDs and file payloads; do not create a second BPMN editor inside Org Design Lab.

### 10.2 Suggested repository structure

```text
org-design-lab/
├── PLAN.md
├── STYLE.md                         # carry over attached source exactly
├── README.md
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── netlify.toml
├── Dockerfile                       # Railway, static Caddy image
├── Caddyfile                         # Railway SPA routes and health check
├── .dockerignore
├── .env.example
├── public/
│   ├── favicon.svg
│   └── samples/                      # public safe/fictional sample imports
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── AppShell.tsx
│   │   ├── router.tsx
│   │   ├── theme.tsx
│   │   ├── i18n.ts
│   │   └── providers.tsx
│   ├── styles/
│   │   ├── tokens.css
│   │   ├── global.css
│   │   ├── components.css
│   │   ├── graphs.css
│   │   └── features.css
│   ├── components/
│   │   ├── ui/                        # Button, Dialog, Tabs, Callout, etc.
│   │   ├── charts/                    # themed wrappers, table alternatives
│   │   ├── cytoscape/                # stable Cytoscape lifecycle wrapper
│   │   ├── graph-inspector/
│   │   └── accessibility/
│   ├── domain/
│   │   ├── organization/schema.ts
│   │   ├── organization/commands.ts
│   │   ├── organization/relations.ts
│   │   ├── organization/validation.ts
│   │   ├── organization/projections/
│   │   │   ├── org-chart.ts
│   │   │   ├── dependencies.ts
│   │   │   ├── team-topologies.ts
│   │   │   ├── org-topologies.ts
│   │   │   ├── unfix.ts
│   │   │   ├── less.ts
│   │   │   └── vsm.ts
│   │   ├── diagnostics/
│   │   ├── algorithms/
│   │   └── simulation/
│   ├── data/
│   │   ├── encyclopedia/
│   │   ├── lessons/
│   │   ├── challenges/
│   │   ├── cases/
│   │   ├── references/
│   │   └── content-index.ts
│   ├── features/
│   │   ├── home/
│   │   ├── encyclopedia/
│   │   ├── learning/
│   │   ├── compare/
│   │   ├── studio/
│   │   ├── frameworks/
│   │   │   ├── team-topologies/
│   │   │   ├── org-topologies/
│   │   │   ├── unfix/
│   │   │   └── less/
│   │   ├── simulations/
│   │   ├── challenges/
│   │   ├── cases/
│   │   └── work/
│   ├── hooks/
│   ├── lib/
│   │   ├── persistence/
│   │   ├── io/
│   │   ├── seeded-random.ts
│   │   ├── id.ts
│   │   └── format.ts
│   ├── test/
│   │   ├── fixtures/
│   │   ├── setup.ts
│   │   └── test-utils.tsx
│   ├── main.tsx
│   └── vite-env.d.ts
├── tests/e2e/
│   ├── navigation.spec.ts
│   ├── encyclopedia.spec.ts
│   ├── studio.spec.ts
│   ├── frameworks.spec.ts
│   ├── challenge.spec.ts
│   ├── persistence.spec.ts
│   └── themes-a11y.spec.ts
├── scripts/
│   ├── validate-content.ts
│   ├── validate-scenarios.ts
│   └── check-links.ts
└── docs/
    ├── IMPLEMENTATION_STATUS.md
    ├── CONTENT_GUIDELINES.md
    ├── FRAMEWORK_CROSSWALK.md
    ├── DECISIONS.md
    ├── TEST_PLAN.md
    ├── DEPLOYMENT.md
    ├── PROVENANCE.md
    └── SCREENSHOTS/
```

Avoid a very large `App.tsx`, inline fake datasets, undocumented utility functions, and an ever-growing single `types.ts`. Domain functions must not import React or Cytoscape.

### 10.3 Canonical organization document model

```ts
type UnitKind =
  | 'organization' | 'business-unit' | 'department'
  | 'product-group' | 'team' | 'crew' | 'base' | 'forum'
  | 'person-role' | 'ai-agent' | 'external-partner'
  | 'platform-group';

type RelationKind =
  | 'reports-to' | 'member-of' | 'owns' | 'depends-on'
  | 'provides-service' | 'collaborates-with' | 'facilitates'
  | 'shares-information' | 'makes-decision-for' | 'supports'
  | 'uses-technology';

interface OrgUnit {
  id: string;
  kind: UnitKind;
  name: string;
  description?: string;
  parentId?: string | null;            // containment hierarchy
  headcount?: number;                  // team/department; optional
  capacityFte?: number;                // optional and assumed/observed flag
  purpose?: string;
  mission?: string;
  capabilities?: string[];
  valueStreams?: string[];
  ownerOf?: string[];                   // IDs of product/capability entities
  status?: 'current' | 'proposed' | 'retiring';
  teamTopologies?: {
    type: 'stream-aligned' | 'enabling' |
          'complicated-subsystem' | 'platform';
    justification?: string;
    loadEstimate?: { intrinsic: number;
      extraneous: number; germane: number; method: string };
  };
  orgTopologies?: {
    skillsMandate: 1 | 2 | 3 | 4;
    workMandate: 1 | 2 | 3 | 4;
    rationale: string;
    evidence: string[];
    assessmentVersion: string;
  };
  unfix?: {
    crewType?: 'value-stream' | 'platform' | 'capability' |
      'facilitation' | 'experience' | 'partnership' | 'governance';
    baseId?: string;
    isCaptain?: boolean;              // preferably modeled as role assignment
  };
  tags: string[];
  metadata?: Record<string, string | number | boolean | null>;
}

interface OrgRelation {
  id: string;
  kind: RelationKind;
  sourceId: string;
  targetId: string;
  label?: string;
  weight?: number;
  direction: 'directed' | 'undirected';
  interactionMode?: 'collaboration' | 'x-as-a-service' | 'facilitating';
  activeFrom?: string;
  activeUntil?: string;
  context?: string;
  evidence?: string;
  assumptions?: string[];
}

interface ProductArea {
  id: string;
  productId: string;
  name: string;
  description?: string;
  productBacklogId?: string;
}

interface OrganizationDocument {
  schemaVersion: 1;
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  units: OrgUnit[];
  relations: OrgRelation[];
  products: Array<{ id: string; name: string;
    vision?: string; backlogId?: string }>;
  productAreas: ProductArea[];
  valueStreams: Array<{ id: string; name: string; stageIds: string[] }>;
  stageDefinitions: Array<{ id: string; name: string;
    owningUnitId: string; serviceTimeHours?: number }>;
  capabilities: Array<{ id: string; name: string; category?: string }>;
  scenario?: { id: string; version: string; context: string };
  designIntent: { strategicGoal?: string;
    targetOutcomes?: string[]; constraints?: string[] };
  annotations: Array<{ id: string; targetId?: string;
    text: string; kind: 'note' | 'assumption' | 'risk' }>;
  viewStates: Record<string, { positions: Record<string,
    { x: number; y: number }>; zoom?: number; pan?: { x: number; y: number } }>;
  snapshots: Array<{ id: string; name: string;
    createdAt: string; document: Omit<OrganizationDocument, 'snapshots'> }>;
}
```

**Important schema enhancements before production:** define clean versioned Zod schemas and normalized references; ensure `reports-to` does not duplicate/conflict with `parentId`; derive one from the other through an explicit policy. Represent capability/product ownership as actual `owns` relations, not divergent `ownerOf` fields. The interfaces above show *semantic scope*, not a command to duplicate data. Prefer:

- canonical `units`, `products`, `capabilities`, `relations` normalized by ID;
- a single source of truth for each relation;
- projections computed on demand;
- `viewStates` storing presentation-only information;
- snapshots stored separately from the main document in IndexedDB to avoid recursive explosions.

**Agent must finalize this normalization in `docs/DECISIONS.md` before implementing persistence.** The model must be the same for every framework. Do not store six incompatible “organizations.”

### 10.4 Data flow and boundaries

```text
                         ┌──────────────────────┐
                         │ Content & curriculum │
                         │  local MDX/JSON/TS    │
                         └──────────┬───────────┘
                                    │ articles, scenarios, challenges
                                    ▼
  User events → React pages → Zustand commands → Canonical org document
                                    │                     │
                                    │                     ├→ Zod validation
                                    │                     ├→ IndexedDB save
                                    │                     ├→ JSON exports
                                    │                     └→ named snapshots
                                    ▼
                            Pure projection layer
                    ┌───────────────┼────────────────┐
                    ▼               ▼                ▼
            Cytoscape views     SVG mapping     Diagnostics/metrics
                    │               │                │
                    └───────────────┼────────────────┘
                                    ▼
                           Simulation (Worker)
                                    ▼
                             Plots + rubric
```

No business rules in UI components. No derived metrics stored redundantly unless clearly a cached result with input hash and engine version.

### 10.5 Graph adapter API

```ts
interface GraphProjection {
  viewId: string;
  elements: Array<{
    group: 'nodes' | 'edges';
    data: Record<string, unknown> & { id: string };
    position?: { x: number; y: number };
    classes?: string;
  }>;
  layout: 'manual' | 'dagre' | 'breadthfirst' | 'cose' | 'grid';
  visibleNodeIds: string[];
  diagnostics: Diagnostic[];
}

interface Diagnostic {
  id: string;
  level: 'info' | 'warning' | 'error';
  entityIds: string[];
  title: string;
  explanation: string;
  recommendation?: string;
  conceptId?: string;
}
```

Cytoscape React wrapper must initialize **once per canvas**, register plugins once, update graph incrementally where safe, dispose listeners on unmount, observe container resize and theme changes, preserve view state and clean up fully. Provide structural diffing for large graphs if necessary. Unit-test projections independently from rendered graphs.

### 10.6 Application state and persistence

- `localStorage`: theme (`light`, `dark`, `system`), language, selected last-used workspace ID; no large graphs.
- `IndexedDB`: projects/documents, snapshots, challenge attempts, progress, local content/bookmarks, optionally simulation reports. Version stores explicitly.
- Automatic save: debounced (e.g. 500–800 ms), `unsaved`/`saved`/`save failed` visible; no claim of save before transaction success.
- Import: file size cap, validated JSON, schema migrations, cross-ID validation, cycle validation, dangerous content sanitized, sensible error details. Never execute arbitrary imported code or HTML.
- Export: preserve metadata, scenario ID/version, layout coordinates, evidence/assumptions; optional user selection to exclude notes or sensitive information.
- Reset: “Reset current scenario” and “Delete all local data” clearly separate; destructive actions confirm.
- Sharing: initial phase via downloadable JSON, optionally compressed URL-encoded **small** view-only scenarios when safe. Do not put personal employee data in URLs.

### 10.7 Content and search pipeline

Store editorial content in committed reviewed files. Build semantic cross-links and a searchable index at build time. Script checks:

- all entry `id`, article URLs, concepts and graph references unique;
- every required section present for reviewed entries;
- all learning paths point to valid lessons;
- every challenge points to an existing scenario/evaluator;
- source references have proper attribution, access date/edition where relevant;
- no official copyrighted images checked in without license record;
- alias normalization does not create ambiguous silent redirects;
- old framework versions and current editions named explicitly.

Consider sanitized MDX for editorial convenience, but never render arbitrary imported MDX/HTML. Use ordinary `.ts` data objects for interactive visualization recipes; render text as escaped React content.

---

## 11. UI, visual identity and style guidelines

**Source:** the supplied `STYLE.md` describes the implemented BPMN Studio language. Org Design Lab must look like its **sister application**, not a new unrelated product: calm, compact, analytical, bordered surfaces, high information density, restrained orange, blue controls, Inter/IBM Plex Sans, Lucide outline icons, complete light/dark themes.

### 11.1 Design principles

1. Work first: give 60–75% of the workspace to models, graphs, lessons and results.
2. Separate interface chrome from domain notation; domain colors encode *type*, not quality.
3. Keep explanations **next to** actions. Diagrams should have useful legends, tooltips and inspectors.
4. Support analytic comparison rather than flashy visual motion.
5. No oversized gradient hero, no glassmorphism, no heavy cards, no gratuitous gamification.
6. Never signal an organizational theory as universally “advanced/better” with triumphal color coding.

### 11.2 Exact core tokens (from STYLE.md)

```css
:root, [data-theme="light"] {
  color-scheme: light;
  --bg: #f4f6f9;
  --bg-elevated: #ffffff;
  --bg-subtle: #eef1f5;
  --bg-sunken: #e6eaf0;
  --bg-hover: #e9eef5;
  --border: #d6dce5;
  --border-strong: #b7c1cf;
  --text: #17202c;
  --text-muted: #4b5867;
  --text-subtle: #6b7787;
  --text-on-primary: #ffffff;
  --primary: #1f5f8b;
  --primary-hover: #184d72;
  --primary-soft: #e3eef7;
  --primary-strong: #123b59;
  --accent: #d9822b;
  --accent-soft: #fbeedd;
  --error: #c0392b; --error-soft: #fbe9e7;
  --warning: #b7791f; --warning-soft: #fdf3dc;
  --recommendation: #2b6cb0; --recommendation-soft: #e6f0fa;
  --info: #5a6779; --info-soft: #eef1f5;
  --success: #2f855a; --success-soft: #e3f4ea;
  --chart-1: #2a78d6; --chart-2: #eb6834; --chart-3: #1baf7a;
  --chart-grid: #e1e0d9; --chart-axis: #c3c2b7;
  --chart-muted: #898781; --chart-surface: #ffffff;
  --canvas-bg: #ffffff;
  --radius-sm: 6px; --radius: 10px; --radius-lg: 14px;
  --font-sans: 'Inter', 'IBM Plex Sans', system-ui, -apple-system,
    'Segoe UI', Roboto, sans-serif;
  --font-mono: 'JetBrains Mono', 'IBM Plex Mono', ui-monospace,
    SFMono-Regular, Menlo, monospace;
}

[data-theme="dark"] {
  color-scheme: dark;
  --bg: #0f141b;
  --bg-elevated: #171e27;
  --bg-subtle: #1c2430;
  --bg-sunken: #121821;
  --bg-hover: #233042;
  --border: #2b3645;
  --border-strong: #3b4a5e;
  --text: #e6ebf1;
  --text-muted: #b2bdcb;
  --text-subtle: #8a97a8;
  --text-on-primary: #0b1520;
  --primary: #5aa7d8;
  --primary-hover: #7ab9e3;
  --primary-soft: #16314a;
  --primary-strong: #a8d3ef;
  --accent: #f0a457;
  --accent-soft: #3a2a17;
  --error: #f2776a; --error-soft: #3b1d1a;
  --warning: #e8b45a; --warning-soft: #3a2d14;
  --recommendation: #79b2ec; --recommendation-soft: #172a40;
  --info: #a3afbf; --info-soft: #1f2833;
  --success: #6fcf97; --success-soft: #16301f;
  --chart-1: #3987e5; --chart-2: #d95926; --chart-3: #199e70;
  --chart-grid: #2c2c2a; --chart-axis: #383835;
  --chart-muted: #898781; --chart-surface: #171e27;
  --canvas-bg: #141a22;
}

:root {
  --status-good: #0ca30c;
  --status-warning: #fab219;
  --status-serious: #ec835a;
  --status-critical: #d03b3b;
  --focus-ring: 0 0 0 3px rgba(31,95,139,.35);
}
[data-theme="dark"] { --focus-ring: 0 0 0 3px rgba(90,167,216,.45); }
```

Implement exact base visual tokens above; use local derived role tokens when needed. For example, do not use `--chart-2` as a universal “warning” color. Check source `STYLE.md` for the complete shadows and component recipes, not just this excerpt.

### 11.3 Org-domain colors and semantics

Introduce *independent* `--org-*` categorical colors with readable dark/light variants. Example mapping may be adjusted for contrast but must remain stable:

| Semantic type | Suggested color | Non-color marker |
|---|---|---|
| Stream-aligned/value-stream | Blue | Rounded rectangle + `S` legend label |
| Platform | Teal | Platform stack icon |
| Enabling/facilitation | Violet | Help/bridge icon; dashed facilitator edge |
| Complicated subsystem/capability | Amber | Gear icon |
| Governance | Slate | Shield icon |
| Experience | Rose | User-journey icon |
| Partnership | Green | External-handshake icon |
| Candidate change | Orange accent | Dashed outline + “Proposed” label |
| Error/warning | Existing semantic tokens | Alert icon + precise text |

**Do not take official copyrighted icons/graphics from a framework without permission.** Build consistent original glyphs. Do not encode Org Topologies position as “success” green just because it is at the top-right of a map.

### 11.4 Typography and density

Use `14px/1.5` body; h1 `26px/650`; h2 `20px/650`; h3 `16px/650`; compact panel/table `13px`; labels `12px/600`; hint `12px`; metadata `11px`; KPI `22px/700` tabular. Homepage hero only `32px`, not a huge commercial splash. Explanatory paragraphs max `76ch`. Use monospace for IDs, formulas, traces, JSON and shortcuts.

Spacing scale: 2–4/6/8/10–12/14–16/18/20–24/28–32/40–48 px. Borders 1px. Buttons 34px high (small 28), radius 6px; cards radius 10px; dialogs 14px; pills only badges/chips. Keep hover transitions ≈120ms, toast ≈180ms, progress ≈250ms; disable/reduce if reduced motion is requested.

### 11.5 Navigation/layout and responsive rules

- 56px brand/header rows; 232px sidebar expanded and 64px collapsed.
- Standard page content max width ≈1080px where prose/dashboards benefit.
- Workspace graph takes remaining width; desktop inspector 420px; at <=1100px inspector ~340px; at <=820px inspector moves below graph and navigation is compact/horizontal.
- 280px reference index on larger screens; collapses above article below ~900px.
- Lesson layout: 260–300px progress rail when space allows, main content, optional narrow context card; avoid triple panes on small laptop.
- Graph mobile support: viewing/searching/inspector/form-editing remain usable on touch; advanced drag is a progressive enhancement. Do not require precision edge drawing on a phone.
- At minimum review at **1440×900, 1280×800, 1024×768, 820×1180, 390×844**, in light/dark themes.

### 11.6 Shared components to build first

`AppShell`, `PageHeader`, `Toolbar`, `SidebarNav`, `Button`, `IconButton`, `Card`, `TabList`, `Chip`, `Badge`, `Callout`, `KpiTile`, `DataTable`, `Dialog`, `Toast`, `EmptyState`, `ErrorBoundary`, `SplitPane`, `CanvasControls`, `GraphLegend`, `GraphInspector`, `AssumptionPanel`, `SourceBadge`, `EvidenceLevel`, `ConceptLink`, `ChallengeProgress`, `ChallengeFeedback`, `ChartCard`, `ThemedTooltip`, `SaveStatus`, `FrameworkVersionNote`.

Implement keyboard focus, dialog focus trapping and restoration, Escape behavior, ARIA tab key navigation, icon-only labels, reduced motion, contrast checks and accessible graph table. The inherited STYLE.md explicitly identifies some missing behaviors in its original source app; **fix them in this new app**.

### 11.7 Example full workspace composition

```text
┌─────────────────┬─────────────────────────────────────────────────────────┐
│ Logo + app name │ Org Design Lab > E-commerce redesign      [Light/Dark] │
├─────────────────┼─────────────────────────────────────────────────────────┤
│ HOME            │ [Undo] [Redo] [Add team] [Relate] [Layout] [Compare]   │
│ Learn           ├─────────────────────────────────────────────────────────┤
│ Encyclopedia    │ Tabs: Org Chart | Dependency | TT | OT | unFIX | LeSS │
│ Explore         ├───────────────────────────────────────┬─────────────────┤
│ STUDIO          │                                       │ INSPECTOR       │
│ My Designs      │                                       │ Team: Checkout  │
│ Simulations     │          CYTOSCAPE / SVG CANVAS       │ Mission         │
│ Challenges      │                                       │ Owns            │
│ Cases           │                                       │ Capabilities    │
│                │                                       │ Relations       │
│                │                                       │ Risks + advice  │
│ SETTINGS        │                                       │                 │
├─────────────────┼───────────────────────────────────────┴─────────────────┤
│ Saved locally   │ [Diagnostics 3] [Assumptions]  Zoom 72%  [Fit] [Export]│
└─────────────────┴─────────────────────────────────────────────────────────┘
```

Do not introduce big floating promotional widgets into the analytical canvas. Empty editor state should include a brief clear path: “Create a team, choose a sample, or import an organization.”

---
## 12. Deployment — the same production app on Netlify and Railway

### 12.1 Deployment principle

**Ship a static SPA first.** Vite emits `dist/`. Netlify publishes those files directly. Railway builds the same files and serves them through a small Caddy container. The domain models, learning content, simulators, persistence and import/export remain in the browser. There are **no platform-specific runtime APIs and no mandatory server calls**.

Current references: https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/ and https://docs.railway.com/guides/react . Important October 2026 operational note: Railway's documentation states **legacy `railway.json` / `railway.toml` Config as Code is deprecated for new services** in favor of Infrastructure as Code (`.railway/railway.ts`); avoid relying on a new `railway.json` setup. A plain **Dockerfile + Caddyfile** is portable and endorsed by Railway's React guide. Reference: https://docs.railway.com/config-as-code .

### 12.2 Standard package scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview --host 0.0.0.0",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "format": "prettier --write .",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "validate:content": "tsx scripts/validate-content.ts",
    "validate:scenarios": "tsx scripts/validate-scenarios.ts",
    "check": "npm run typecheck && npm run lint && npm run validate:content && npm run validate:scenarios && npm run test && npm run build"
  }
}
```

The code block defines expected **scripts**, not a complete `package.json`. Agents must generate the package with dependencies, engines, `private: true`, correct React/TypeScript versions and a committed lockfile; verify compatibility with chosen ESLint/Vite/TS packages. Pin a current maintained Node LTS major via `.nvmrc` or `.node-version` and use the same version in CI/Docker. The Docker example below assumes **Node 22**; revisit that choice if dependencies require another supported LTS version. Avoid `vite preview` as a long-lived production server on Railway.

### 12.3 Netlify configuration (root `netlify.toml`)

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

**Steps:** connect GitHub repo → build using a supported Node LTS → `npm run build` → publish `dist` → ensure deep routes serve `index.html` via SPA fallback → verify all JavaScript/CSS chunks and sample files resolve. The rewrite must not intercept existing assets incorrectly; Netlify's standard `200` rewrite serves them normally.

**Netlify smoke:** open `/`, `/encyclopedia/team-topologies`, `/studio`, and `/challenges/feature-team-redesign` directly in a fresh browser; refresh; import/export JSON; verify local save; inspect graph; run a short simulation; no console or 404 errors.

### 12.4 Railway configuration: multi-stage Docker image

Root `Dockerfile`:

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM caddy:2-alpine
WORKDIR /srv
COPY --from=build /app/dist /srv
COPY Caddyfile /etc/caddy/Caddyfile
EXPOSE 3000
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile"]
```

Root `Caddyfile`:

```caddyfile
{
  auto_https off
  admin off
}

:{$PORT:3000} {
  encode zstd gzip

  handle /health {
    respond "ok" 200
  }

  handle {
    root * /srv
    try_files {path} /index.html
    file_server
  }
}
```

Root `.dockerignore`:

```gitignore
.git
node_modules
dist
coverage
playwright-report
test-results
.env
.env.*
!.env.example
.DS_Store
```

**Railway steps:** create project from GitHub repository → select Dockerfile-based build (auto-detection normally finds it) → generate public domain → configure health check `/health` in service settings, if desired → validate the environment-supplied `PORT` works → visit deep links directly. If the environment does not provide `PORT`, default is `3000` (also suitable for local `docker run -p 3000:3000`). HTTPS terminates at Railway's edge; disable Caddy automatic HTTPS in the container.

**Railway smoke:** `GET /health` returns **HTTP 200** and `ok`; `/studio` returns the SPA; HTML assets load, browser reload works; no accidental Vite development server. Confirm Railway domain and build logs.

### 12.5 Environment variables and privacy

- Use **zero secrets** for first release.
- Build-exposed `VITE_*` variables are **public client code**. Do not put passwords, personal details, tokens, private API credentials, or teaching-system keys into Vite variables.
- Keep `.env.example` limited to optional non-secret values, e.g. `VITE_APP_NAME` or public analytics opt-in status (default off).
- Same repository and tag should produce semantically identical assets on both hosts; host-specific Caddy headers are allowed but feature behavior must match.
- Privacy: synthetic sample organizations by default. Real imported organizations stay in the device's IndexedDB; do not transmit them to any server in v1. Add a visible “Data stored locally” message and export/delete controls.

### 12.6 Optional future hosted collaboration (not MVP)

Only if later required: define `StorageAdapter` and `CollaborationAdapter` interfaces, implement browser/local versions first, then add a portable backend (e.g. Hono/Fastify + PostgreSQL, separately deployed) that both Netlify and Railway frontends can call through a clearly configured public API URL. Auth, authorization, GDPR, auditing, data retention, server validations and rate limits then become independent mandatory work. Never let future collaboration block static-first release.

---

## 13. Accessibility, performance, security and content compliance

### 13.1 Accessibility — practical WCAG 2.2 AA target

- Every graph action has a **DOM/keyboard alternative**: create/edit node and relation via form, navigate list/tree, search, select, and inspect.
- All diagrams have a summary, legend and tabular representation; informative graphics have meaningful accessible names. Do not rely on colors or icons alone.
- Modal focus trap, Escape close, focus restoration, tab keyboard navigation, arrow keys for tablists/menus where relevant, skip-to-main link, visible focus.
- 200% zoom and 400% reflow tested on core routes; meaningful labels remain available in mobile navigation.
- Reduced motion: no looping animated node motions; optional simulation playback pauses and can be stepped frame-by-frame.
- Support readable tooltip text, target sizes, validation errors, sufficient contrast, no abrupt layout shifts, and both themes.
- Chart data also available as table/CSV; color legends include pattern/shape/label.
- User-provided graph names and notes are escaped; do not inject raw HTML.

### 13.2 Performance budgets (targets, not invented measurements)

- Initial JS: aim for <350 kB compressed on landing/encyclopedia (framework/editor libraries lazy-loaded); capture actual bundle sizes in CI and review outliers.
- First meaningful screen on typical broadband: target <2.5 s on representative hardware, verify with Lighthouse rather than assert.
- Common 50-node graphs: responsive pan/zoom, edits without obvious jank; large 300-node sample: usable via filters and progressive disclosure.
- Simulations over ~10k–50k events: move computation to worker if they block UI; cap resource consumption, show stop/cancel and warning for heavy runs.
- Content: build-time code-split lessons and references; pre-index search; images and animations loaded only when needed.
- Persist compact snapshots, not full event logs; do not quota-exhaust IndexedDB silently.

### 13.3 Security checklist

- Validate imports with Zod and size limits; sanitize/escape text, prevent prototype-pollution surprises, reject unknown executable content.
- No `eval`, remote arbitrary module imports, unsafe HTML from content, or third-party script injection.
- Test malformed/circular references, extreme IDs/strings, graph explosion, multiple document versions, corrupted IndexedDB and simulation resource limits.
- Keep minimal dependencies and inspect licenses/vulnerabilities. No implicit upload of user work.
- Configure sensible HTTP headers at host level when compatible with Vite assets; verify CSP against actual compiled chunks instead of installing a policy that breaks graphs.

### 13.4 Licensing, brands and intellectual property

The following **are trademarks and/or protected original materials**: Team Topologies, Org Topologies, unFIX, LeSS and some diagram/card libraries. Their ideas and terminology may be explained with appropriately attributed educational commentary, but their artwork, published diagrams, licensed cards, premium courses, exact text, and logos require a usage-rights check. Use distinct original UI visualizations. Specifically, Team Topologies' public usage guidance requires unchanged illustration reuse with particular attribution and permission conditions; therefore the default strategy is **not to ship their illustrations**. Cite a framework's official page and authors without implying endorsement or certification.

For each imported illustration, retain `source`, `license`, `permission record`, `attribution text`, `date checked` in `docs/PROVENANCE.md`. If unclear, use an independently designed pedagogical diagram without copying a proprietary image. Do not redistribute PDFs from the course materials as bundled app assets absent explicit distribution rights, even if you are using them as an editorial basis.

### 13.5 Academic neutrality and guardrails

- No generated claim that a specific organization, worker or employee is incompetent based on a graph metric.
- Cultural types are analytical models, **not** automatic diagnoses; label survey measures if user-entered and distinguish local inference from validation.
- All numeric scenario results carry model assumptions; distinguish “measured” vs “simulated” vs “illustrative.”
- Never use color semantics suggesting modern = good/classical = bad. A functional hierarchy may be optimal for stable, high-compliance work under some constraints.
- Don't over-generalize from famous practitioner examples (Spotify, Google, Toyota) or vendor marketing to all IT organizations.
- Provide alternatives and limitations when a framework has weak empirical validation or substantial context dependence.

---

## 14. Implementation roadmap — agent work packages and dependency gates

**Strategy:** build a functional **vertical slice before breadth**. A beautiful glossary with fake interaction, or an impressive Cytoscape canvas disconnected from the canonical model, does not pass. Each phase has an owner-domain, deliverables, tests and explicit exit gate. Work can be distributed in parallel *within* a phase only after shared interfaces are fixed.

### Phase 0 — Research, normalization and repo governance (P0)

**Tasks**
- [ ] Initialize repo with this `PLAN.md` and untouched source `STYLE.md`.
- [ ] Review source lectures and official framework references; build page/URL bibliography, source-version notes and licensing register.
- [ ] Create `docs/DECISIONS.md` (architecture decisions), `docs/FRAMEWORK_CROSSWALK.md`, `docs/CONTENT_GUIDELINES.md`, `docs/IMPLEMENTATION_STATUS.md`.
- [ ] Set `npm` package manager/lockfile, maintained versions, Node LTS and TypeScript strict mode.
- [ ] Finalize normalized canonical schema (one reporting relation, one ownership truth, snapshot strategy), Zod validators and import migrations.
- [ ] Define domain IDs, entity/relation constraints, challenge evaluator registry API and simulation API.
- [ ] Confirm current Org Topologies terminology and verify unFIX/LeSS version-specific details; record access date.

**Exit gate:** a second agent can read domain contracts and implement a graph view **without asking what a “team”, “mandate”, “relation” or “product” means**. Schema validation tests run.

### Phase 1 — Shell, design system and routing (P0)

**Tasks**
- [ ] Implement `STYLE.md` light/dark/system tokens, fonts, navigation, toolbar and shared components.
- [ ] Build routes for home, encyclopedia, learn, studio, simulation, challenges, cases, work, settings.
- [ ] Implement accessible dialogs, tabs, focus/skip link, toasts and responsive layouts.
- [ ] Add persistent theme and language-ready strings; wire proper empty/loading/error states.
- [ ] Make responsive desktop/tablet/mobile screenshots in both themes.

**Exit gate:** all routes work, no blank click targets, color/spacing matches STYLE.md, all interactive UI components respond, and route reloads work locally and under a production `vite preview` smoke test.

### Phase 2 — Canonical model and first real editor (P0)

**Tasks**
- [ ] Implement schema, command processor, Zod imports, graph projections, undo/redo and local persistence.
- [ ] Render **functional IT organization sample** in Cytoscape hierarchy view.
- [ ] Create/edit/delete units and typed relations, reparent teams, inspect, run layout, pan, fit and export.
- [ ] Save/load project, local autosave, delete/restore snapshots, JSON import/export.
- [ ] Add reporting-cycle, orphan-reference, invalid containment and ownership diagnostics.
- [ ] Add accessible graph explorer table and keyboard relation editing.

**Exit gate:** import initial sample → add team → connect dependency → rename → undo → redo → reload browser → recover changes → export JSON → import same file into a fresh workspace → graph/content equivalent. E2E automated.

### Phase 3 — Encyclopedia and guided learning (P0)

**Tasks**
- [ ] Build reviewed encyclopedia schema, routes, search, tag filters, related concepts and evidence labels.
- [ ] Seed 30–40 **meaningful articles**, beginning with foundational/classical/culture/system and core modern frameworks.
- [ ] Build two full learning paths: foundations and modern structural toolkits; at least 12 coherent lessons total.
- [ ] Add historical timeline and compare desk for at least five representative entries.
- [ ] Wire article → working example → related challenge links.
- [ ] Include citations/primary-source links, limits, terminology and source date.

**Exit gate:** a learner can start on the home dashboard, learn Weber/Conway/Team Topologies, compare them, open a working diagram, finish a quiz and see accurate feedback. No article presents an unsupported invention as an established fact.

### Phase 4 — Flagship Team Topologies and architecture alignment (P0)

**Tasks**
- [ ] Build team-type, interaction-type and capability editor with graph projections.
- [ ] Add linked architecture/service graph and Conway-mismatch explorer.
- [ ] Implement cognitive load proxy inspector with explicit assumptions and sensitivity.
- [ ] Add e-commerce case initial design and target snapshots.
- [ ] Build Team Topologies challenges C07/C12/C13 and one graded graph redesign.

**Exit gate:** real edits flow between reporting, Team Topologies and architecture views. Challenge feedback is derived from model state. Exported JSON preserves relations, team types and service ownership.

### Phase 5 — Org Topologies, unFIX and LeSS (P0 → P1)

**Tasks**
- [ ] Implement accessible Org Topologies 2×2 and 4×4, 16 codes, rationale, strategy-goal fit and mapping unknown states.
- [ ] Implement MADE as-is/target and change experiments; legacy terms explained separately.
- [ ] Implement unFIX Base/Crew/Forum compound graph and role/gov relationships.
- [ ] Implement LeSS single-product shared backlog/team view and LeSS Huge requirement-area concept.
- [ ] Add comparable scenarios and C14–C17 challenges.
- [ ] Implement **same-project multi-lens comparison** with explicit partial mapping and “insufficient data” states.

**Exit gate:** one 40+ unit example can be viewed/edited in TT, OT and unFIX without data corruption. Creating a Crew, a mapped mandate and a shared product backlog does **not** rewrite unrelated team/reporting data. Export/reimport roundtrip succeeds.

### Phase 6 — Simulation and metrics (P1)

**Tasks**
- [ ] Implement seeded work-item flow engine, queue/capacity service model, documented assumptions and reproducibility tests.
- [ ] Implement graph diagnostics and meaningful metrics with origin labels.
- [ ] Build A/B experiment config, paired seed comparison, chart and data table.
- [ ] Add TOC bottleneck lab, AI bottleneck migration and cognitive-load proxy exercise.
- [ ] Make simulation cancellable/nonblocking; preserve engine version in reports.

**Exit gate:** baseline/redesign with identical seed produces reproducible output and explicit source of changed parameters; adding capacity at a **non-bottleneck** is not automatically rewarded; metrics validate against hand-calculated fixtures.

### Phase 7 — Challenge engine, cultural and classical depth (P1)

**Tasks**
- [ ] Build 20+ functioning challenges from the catalogue, including all 6 mechanics.
- [ ] Implement self-reflection rubric for open-ended design decisions and reliable local attempt history.
- [ ] Add Schein/CVF/Westrum interactive culture modules and relevant classical management visuals.
- [ ] Add hints, explanations, misconceptions, progression and teacher reset.
- [ ] Implement “model solutions” as one or more justified alternatives, never universal canon.

**Exit gate:** 20 challenges are fully data-backed; at least 12 are objectively checked by deterministic evaluators, others have explicit reasoning/reflection rubrics; no “Check” button simply displays canned success.

### Phase 8 — Case library, synthesis and complete content (P1)

**Tasks**
- [ ] Add 10+ cases; four with both guided and unguided mode, two with complete A/B design snapshots.
- [ ] Complete six learning paths and 75+ substantial reviewed encyclopedia entries, including IT governance and frameworks' limitations.
- [ ] Build full encyclopedia concept graph, comprehensive compare desk and framework selection guide.
- [ ] Add change recommendation generator based on user choices and hypotheses (**templated, transparent, no AI required**).
- [ ] Produce printable/exportable case and experiment reports.

**Exit gate:** the core teaching outcomes in the two course PDFs are navigable and exercisable; all major named modern frameworks in this plan have primary-source references, functioning visual examples and limitations.

### Phase 9 — Production readiness and dual-host deployment (P0 blocker for public release)

**Tasks**
- [ ] Add Netlify `netlify.toml`, Railway `Dockerfile` and `Caddyfile`, README deployment guides.
- [ ] CI runs static typecheck, lint, unit tests, content and scenario validation, build, targeted Playwright.
- [ ] Audit keyboard accessibility, ARIA, light/dark, 390px layout and chart alternatives.
- [ ] Check suspicious user imports, version migration, large graph handling and worker cancellation.
- [ ] Verify nested browser routes and health checks on BOTH Netlify and Railway using deployed URLs; record actual URLs/build hashes in `docs/IMPLEMENTATION_STATUS.md`.
- [ ] Check package licenses, visual provenance, source attribution, no keys in Vite build.

**Exit gate:** deploy a tagged revision on both hosts. Start flagship case at `/cases/e-commerce-platform`, deep-link to `/studio`, modify graph, save, refresh, simulate, finish challenge and export report on both platforms. Both runs pass without errors.

### Phase 10 — Stretch backlog (P2, do not block core)

- [ ] Wardley Maps authoring and extended systems-thinking experiments.
- [ ] Additional structural lenses: federated IT, Holacracy/Sociocracy richer patterns, project-to-product funding simulator.
- [ ] Internationalization completeness: English and Croatian content/labels, no untranslated interactive controls.
- [ ] Accessibility beyond minimum: improved graph keyboard path discovery, narrated diagrams, read-only classroom presentation mode.
- [ ] Shareable compressed view-only scenario links with privacy safeguards.
- [ ] Instructor authoring UI for challenges/cases with import/export and schema validation.
- [ ] LMS interoperability via simple exportable assessment records (design first; no ad hoc insecure Moodle integration).
- [ ] Interoperability adapters with BPMN Studio and Process Mining Lab by explicit file contract.
- [ ] Optional authenticated cloud sync with independent API and privacy review.

---

## 15. Multi-agent coordination contract

### 15.1 Suggested agent responsibilities

| Agent | Ownership | Must not do |
|---|---|---|
| **Architect / integrator** | Domain schema, contracts, package design, ADRs, wiring, CI, code review | Let five incompatible models emerge |
| **Design-system agent** | Tokens, shell, reusable controls, accessibility, theme regression | Create a new palette inconsistent with STYLE.md |
| **Graph/workspace agent** | Cytoscape wrapper, projections, commands, inspector, graph tests | Own business logic in Cytoscape elements |
| **Framework specialist agent** | TT, OT, unFIX, LeSS map semantics and official-source references | Assume frameworks are interchangeable or copy copyrighted illustrations |
| **Content/academic agent** | Reviewed encyclopedia, lessons, bibliography, critical context | Invent citations, version terms, case facts or results |
| **Simulation/analytics agent** | Pure models, seeded engines, sensitivity charts, analytic tests | Invent a framework success coefficient |
| **Assessment/case agent** | Challenge registry, evaluators, case scenarios, pedagogy | Award arbitrary scores for open reasoning |
| **QA/deployment agent** | E2E, accessibility, performance, Netlify/Railway parity | Mark public release done without both hosted smoke tests |

If multiple agents run concurrently, coordinate through **contracts and small PRs**. Have the architect merge interfaces *before* parallelizing features. Each PR must identify affected data contract, changed source evidence, test additions, UI screenshots (if visual), and backward-compatibility impact.

### 15.2 Definition of done per feature

A feature is **done** only if all conditions apply:

1. The visible controls perform the action implied by their labels.
2. The feature uses canonical data and survives save/load if it changes user work.
3. The feature has working empty/error/loading/disabled states where relevant.
4. It responds correctly in light/dark and to keyboard/touch as applicable.
5. Concepts/framework claims are accurate, attributed and appropriately qualified.
6. Core logic has unit tests; interactive user journey has an integration/E2E test.
7. It has an original readable visualization and adjacent explanation (where relevant).
8. It includes a concrete IT example or exercise, not only an abstract definition.
9. It does not introduce console errors, broken links, or unavailable routes.
10. It is documented in `docs/IMPLEMENTATION_STATUS.md` with limitations and screenshots.

### 15.3 Suggested first execution prompt for coding agents

> Read `PLAN.md` and `STYLE.md` completely. Start with **Phase 0 and Phase 1**, not the entire product at once. Set up Vite + React + strict TypeScript; decide and document the normalized canonical organization schema, content contracts and project structure. Implement the actual UI shell in the supplied BPMN Studio visual language with light/dark/system theme, functional routing and accessible components. Add unit tests and run the production build. Record decisions and tests in `docs/IMPLEMENTATION_STATUS.md`. Do not create decorative placeholder pages. At the end, identify Phase 2's smallest vertical slice and any contract risks.

### 15.4 Continuous agent handoff format

Every agent handing work to another must report:

```text
TASK ID / PHASE:
FEATURES SHIPPED:
FILES MODIFIED:
DATA CONTRACTS CHANGED:
TESTS RUN (exact commands + results):
SCREENSHOTS / ROUTES VERIFIED:
SOURCE AND LICENSE NOTES:
KNOWN BUGS / LIMITATIONS:
NEXT RECOMMENDED TASK:
```

---

## 16. Acceptance tests and critical user stories

### 16.1 Unit and property tests

- Zod schema accepts valid sample and rejects invalid ID, missing relation endpoint, invalid enum, unknown version, cyclic containment, negative capacity, out-of-range simulation probability.
- Undo/redo preserves document fidelity; nested command transactions have working inverse behavior.
- Serialization `import(export(doc))` preserves semantic equality; fixed graph layout preserved.
- Org Topologies 4×4 classification always yields one of sixteen valid cells for complete inputs and `unmapped` for incomplete ones.
- Team Topologies projection shows original type/interaction values without reinterpretation.
- unFIX containment is acyclic; relation between Crew and Forum correctly survives export.
- LeSS product/backlog structure is consistent with the selected product; validators flag, not silently “fix”, unsupported arrangements.
- Seeded simulator returns exactly the same aggregate values for identical seed, configuration and engine version; probabilities, event ordering and result invariants checked.
- Challenge grader accepts multiple valid solutions when rubric supports them; scoring does not require exact diagram coordinates.
- Search returns both canonical and alias terms, with normalized Croatian accents as supported.

### 16.2 Playwright critical flows

```gherkin
Feature: Organization editor and persistence
  Given I open a functional IT sample organization
  When I create a Checkout team and assign a service dependency
  And I save a named snapshot
  And I refresh the page
  Then the team, dependency and snapshot are present
  When I export JSON and re-import into a new project
  Then organization entities and relations are semantically equivalent

Feature: Framework cross-view coherence
  Given I load the e-commerce case
  When I assign the Checkout team type as stream-aligned
  And I set skills mandate 3 and work mandate 2
  And I switch to Org Topologies 4x4 view
  Then Checkout maps to CAPS-3 with rationale
  When I switch back to Team Topologies
  Then Checkout remains stream-aligned and its edges retain their modes

Feature: Reproducible simulation
  Given I open a saved A/B redesign experiment
  When I run it twice with seed 12345
  Then the same input produces the same results
  And I can see assumptions and chart data as an accessible table

Feature: Complete challenge
  Given I open a problem with a dependency constraint
  When I modify the graph to satisfy the documented rubric
  And I select Check design
  Then I see criterion-level feedback and concept links
  And I can revisit the attempt after reloading

Feature: SPA deployment parity
  Given the same tagged revision is deployed to Netlify and Railway
  When I navigate directly to /encyclopedia/team-topologies
  Then both hosts return the article without a 404
  And the interactive graph and local persistence work
```

### 16.3 Visual regression checklist

Capture automated screenshots of: dashboard, encyclopedia article, timeline, functional org chart, Team Topologies map, unFIX Base, Org Topologies 4×4, MADE target map, LeSS product view, simulation A/B, challenge feedback and settings. Each in both themes, at desktop and narrow mobile sizes. Flag visual issues in graph labels, weird canvas overflow, popover clipping, unreadable edge legend, color contrast and lost inspector controls.

### 16.4 Release-level acceptance matrix

| Requirement | Minimum public-release proof |
|---|---|
| **Classical + modern theory** | 75+ reviewed articles across all theory families; full Tier-1 set; six learning paths |
| **Rich visual interaction** | At least 18 production-ready interactive visualizations spanning graph, SVG, simulation and chart (not static screenshots) |
| **Core modern frameworks** | TT, OT, unFIX, LeSS functional interactive modules; current terminology and real comparison |
| **Graph editor** | Create/change relationships, nested nodes, inspector, undo/redo, multiple views, JSON and image export |
| **Meaningful challenges** | 20+ complete challenges, >=12 with real deterministic evaluators, open reasoning rubric on subjective problems |
| **Cases** | 10+ realistic fictional cases; flagship multi-framework before/after case |
| **Simulations** | Reproducible flow/capacity experiments, A/B assumptions, uncertainty, chart + data table |
| **Source fidelity** | Lecture anchor map, current primary-source references, edition/legacy notes, critical perspective |
| **Visual consistency** | Exact STYLE.md base tokens, responsive shell, accessible dialogs, full light/dark |
| **Portability** | Same Git tag running on Netlify and Railway; SPA deep routes and Railway health check verified |
| **Data safety** | Local-only storage by default, controlled import/export/delete, no secrets or mandatory backend |
| **Maintainability** | Passing TS strict, lint, content/schema validations, unit/integration/E2E, deployment docs |

*Milestone release advice:* ship an openly labeled **beta** after Phase 5 with 30–40 reviewed articles, the complete canonical editor and the four deep-dive frameworks; do not misrepresent that beta as meeting the full-release numerical matrix.

---

## 17. Source and reading bibliography (starter, verify editions)

### 17.1 Primary framework and deployment links

- Team Topologies: https://teamtopologies.com/key-concepts/
- Team Topologies materials/reuse: https://teamtopologies.com/use-of-team-topologies-materials
- Org Topologies map: https://www.orgtopologies.com/mapping
- Org Topologies glossary: https://www.orgtopologies.com/glossary
- Org Topologies three topologies: https://www.orgtopologies.com/topologies
- Org Topologies MADE method: https://www.orgtopologies.com/made
- LeSS official framework: https://less.works/less/framework
- LeSS official rules: https://less.works/less/rules
- unFIX Base types: https://unfix.com/base-types
- unFIX Governance Crew: https://unfix.com/governance-crew
- unFIX origins/model: https://unfix.com/blog/the-unfix-model
- Cytoscape.js docs: https://js.cytoscape.org/
- Netlify + Vite: https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/
- Railway + React: https://docs.railway.com/guides/react
- Railway Config as Code status: https://docs.railway.com/config-as-code

### 17.2 Foundational and applied works (seed editorial bibliography)

The following are reading candidates, not evidence that every historical interpretation is beyond dispute. Verify exact editions, dates, DOI/URLs and reusable illustrations during content authoring.

- Frederick W. Taylor, *The Principles of Scientific Management* (1911).
- Henri Fayol, *Administration industrielle et générale* (1916; later translations).
- Max Weber, writings on bureaucracy and rational-legal authority (*Economy and Society*, posthumous editions).
- Mary Parker Follett, selected writings on integration, authority and organizational relationships (1920s).
- Chester I. Barnard, *The Functions of the Executive* (1938).
- Douglas McGregor, *The Human Side of Enterprise* (1960).
- Peter F. Drucker, *The Practice of Management* (1954); *The Landmarks of Tomorrow* (1959).
- Tom Burns and G. M. Stalker, *The Management of Innovation* (1961).
- Paul Lawrence and Jay Lorsch, *Organization and Environment* (1967).
- Henry Mintzberg, *The Structuring of Organizations* (1979).
- Jay R. Galbraith, work on organization design and the Star Model (verify source/edition).
- Eric Trist and Ken Bamforth, sociotechnical coalmining study (1951).
- Melvin E. Conway, original 1968 paper on organizational design and system architecture.
- W. Ross Ashby, *An Introduction to Cybernetics* (1956).
- Stafford Beer, *Brain of the Firm* (1972) and VSM literature.
- Peter M. Senge, *The Fifth Discipline* (1990).
- Donella H. Meadows, *Leverage Points* (1999); *Thinking in Systems* (2008).
- Dave Snowden and Mary Boone, “A Leader's Framework for Decision Making” (HBR, 2007).
- Edgar Schein, works on organizational culture and leadership (verify edition).
- Kim Cameron and Robert Quinn, *Diagnosing and Changing Organizational Culture* (CVF/OCAI; edition check).
- Amy Edmondson, research on psychological safety and team learning (1999 onward).
- Ron Westrum, organizational culture typology; related DORA/Accelerate studies.
- Eliyahu Goldratt and Jeff Cox, *The Goal* (1984).
- Mary and Tom Poppendieck, *Lean Software Development* (2003).
- Nicole Forsgren, Jez Humble and Gene Kim, *Accelerate* (2018).
- Matthew Skelton and Manuel Pais, *Team Topologies* (2019; subsequent editions).
- Craig Larman and Bas Vodde, books and official LeSS organizational design.
- Jurgen Appelo, *Management 3.0* (2010) and official unFIX patterns.
- Alexey Krivitsky, Craig Larman and Roland Flemm, *10X ORG* (2026).
- Marty Cagan, *Transformed* (2024).
- Mik Kersten, *Project to Product* (2018).
- John Doerr, *Measure What Matters* (2018).
- Official Scrum Guide (2020 edition) and current DORA, SRE, ITIL, ISACA/COBIT and relevant ISO/IEC materials for versioned specialized pages.

**Bibliography maintenance:** store source facts in a shared `references` registry; articles cite stable IDs. A content agent must not quote more than the permitted source amount, silently lift commercially published figures or invent DOI/edition metadata. Cite user lectures as lecture materials when a claim is drawn from them and maintain the link to primary research/framework sources separately.

---

## 18. Product quality north-star demos

Before declaring success, record three short internal video or Playwright-guided demos:

**Demo 1 — From Taylor to Team Topologies (5–10 min).** Start at historical timeline; open Taylor, Weber and contingency theory; explore functional IT sample; identify problems but also benefits; redesign two streams via TT; run A/B simulation; explain why the results depend on assumptions.

**Demo 2 — Org Topologies × unFIX × LeSS (10 min).** Open a SaaS redesign case; map units on current OT 4×4; create target MADE change plan; show one unFIX alternative and one LeSS single-product alternative; explain trade-offs and where mappings are incomplete; export a decision brief.

**Demo 3 — A student challenge end-to-end (5 min).** Open a scenario directly by URL; change the actual graph; receive criterion feedback and explanation; save attempt locally; reload; export progress/project; demonstrate the same experience on Netlify and Railway.

**Final vision:** the student is not memorizing a gallery of frameworks. The student is **learning how to diagnose an IT organization, design alternative structures, predict only what a transparent model permits, and defend the choice critically**.

---

## 19. Immediate next actions — start here

- [ ] Put `PLAN.md` and the supplied `STYLE.md` at repo root.
- [ ] Assign **Agent 1** Phase 0 schema decisions and source/terminology verification.
- [ ] Assign **Agent 2** Phase 1 design system only after shared interfaces are agreed.
- [ ] Implement first vertical slice: functional IT case → Cytoscape org chart → dependency edge → inspector → IndexedDB → export/import → one challenge.
- [ ] Add Team Topologies lens before any expansive animation or deep simulation module.
- [ ] Make the **same single scenario** work in Team Topologies, Org Topologies and unFIX before adding more frameworks.
- [ ] Then implement one genuine seeded A/B flow simulation and the evidence/assumption panel.
- [ ] Deploy early to both Netlify and Railway and keep verifying as the app grows.

**Agents: optimize for correct semantics, pedagogical value, working interaction and portability — in that order.**
