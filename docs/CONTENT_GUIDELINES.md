# Content Guidelines

How to add or edit lessons, cases, and encyclopedia entries.

---

## Encyclopedia entries (`src/data/encyclopedia/`)

### Required fields

Every `ConceptArticle` must have non-empty text for:

| Field | Constraint |
|---|---|
| `summary` | 40–80 words, original text — no filler |
| `sections.problem` | What organisational problem this addresses |
| `sections.mechanism` | How it works |
| `sections.itExample` | A concrete IT organisation example |
| `sections.howToApply` | Practical guidance |
| `sections.strengths` | ≥ 2 items |
| `sections.limits` | ≥ 2 items, including at least one context where it fails |
| `sections.whenNotToUse` | ≥ 1 item |
| `sections.comparisons` | ≥ 1 related concept |
| `primarySources` | ≥ 1 source with author, title, year, and URL |
| `reviewDate` | ISO date (YYYY-MM-DD) |

### Review status

- Start new articles as `reviewStatus: 'draft'`
- After cross-checking with primary sources, change to `'verified'`
- When an upstream framework releases a new version, change to `'needs-review'`

The `validate:content` script enforces all required fields, ISO dates, and cross-references. Run `npm run validate:content` before committing new entries.

### Core concepts

12 entries are marked `isCore: true`. These appear first in the Reference page as gradient tiles and get a "in 30 seconds" text in `coreSummary`. Only mark an entry core if it is directly referenced by at least two lessons or cases.

### Source fidelity

Each article carries one of:

| Tag | Meaning |
|---|---|
| `primary-source-verified` | Verified against the original book, paper, or official framework page |
| `lecture-derived` | Drawn from course materials (Moderni pristupi menadžmentu u IT-u.pdf, Organizacijska kultura.pdf) |
| `pedagogical-example` | Original instructional content, not derived from a named source |

Evidence class (stored in `evidenceClass`):

| Class | Meaning |
|---|---|
| `research` | Peer-reviewed study or meta-analysis |
| `theory` | Conceptual model or theoretical framework |
| `practitioner` | Practitioner synthesis, case report, or consultant model |
| `official-framework` | Published by the framework's official authors |
| `illustrative` | Classroom example or hypothetical scenario |

### Prohibited patterns

1. **No anonymous filler.** Every paragraph must be traceable to a source or tagged `pedagogical-example`.
2. **No universal ranking.** Never use colour, score, or position to imply a framework is universally better than another.
3. **No invented citations.** Check DOI, edition, page number, and date before publishing.
4. **No copyrighted diagrams.** Use original SVG/instructional notation. Cite and link to the original.
5. **No invented company examples.** Use fictional cases. Real companies require a sourced historical reference with date and attribution.
6. **No false precision.** Simulated metrics must be labelled "illustrative". Observed metrics must cite their source.

---

## Lessons (`src/data/learning/paths.ts`, `expanded-paths.ts`)

### Block types

| Kind | Purpose |
|---|---|
| `text` | Prose paragraph |
| `heading` | Section heading (renders as `<h2>`) |
| `callout` | Highlighted box — variants: `info`, `warning`, `recommendation` |
| `quote` | Pull quote with citation |
| `figure` | Inline figure card (links to a registered `vizId`) |
| `interactive` | Embeds a figure inline in the lesson |
| `list` | Bulleted or numbered list |
| `try` | Explicit "try it" block linking to a figure, case, or challenge |

### Every lesson must have

- At least one `interactive` or `try` block pointing to a specific resource (not just the section index)
- 2–3 quiz questions, each with per-answer explanations (`explanation` field on each option)
- At least one `concepts` reference linking to an encyclopedia entry
- An `estimatedMinutes` value

### Quality bar

Lessons should follow the same quality as the hand-written ones in `paths.ts`: varied block structure, a worked IT example, and a quiz that tests understanding rather than memory.

---

## Cases (`src/data/cases/`)

### Required structure

| Field | Constraint |
|---|---|
| `brief` | Markdown, 200–600 words, describes the IT organisation and its current situation |
| `orgTable` | 3–8 rows showing the structure (name, kind, headcount, role) |
| `decisions` | 3–4 decisions, each with 2–4 options |
| `debrief` | Markdown, states what changed, what the evidence cannot tell you, 2 reflection prompts |
| `concepts` | ≥ 2 encyclopedia entry IDs |

### Decision quality

Each option must have:
- `verdict`: `'strong'` | `'defensible'` | `'weak'`
- `feedback`: 2–4 sentences explaining why, specific to this case's context

Weak options should be plausible, not obviously wrong. Defensible options should be genuinely reasonable but not ideal. Never stack the deck with one obviously correct answer.

Each case should have one `'strong'` and one `'defensible'` option per decision as a minimum.

### Debrief

State explicitly what the case analysis cannot tell you (missing data, context-dependence, real-org complexity). Include 2 reflection prompts for learners.

---

## Terminology rules

- English is the content language.
- Framework proper names are unchanged: Team Topologies, Org Topologies, unFIX, LeSS, VSM, DORA.
- Org Topologies current codes: TASKS-1 through WHOLE-4. Legacy codes (Y0, C3, etc.) appear only in "Terminology changed" callouts.
- Search normalises accents; aliases go in `ConceptArticle.aliases`.
