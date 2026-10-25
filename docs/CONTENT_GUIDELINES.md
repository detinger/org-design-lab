# Content Guidelines

## Source fidelity levels

Every piece of content must carry one of these provenance tags:
- `lecture-derived` — drawn from course materials (Moderni pristupi menadžmentu u IT-u.pdf, Organizacijska kultura.pdf)
- `primary-source-verified` — verified against the original book, paper, or official framework page
- `pedagogical-example` — original instructional content not derived from a specific source

## Evidence classes

| Class | Meaning |
|---|---|
| `research` | Peer-reviewed study or meta-analysis |
| `theory` | Conceptual model or theoretical framework |
| `practitioner` | Practitioner synthesis, case report, or consultant model |
| `official-framework` | Published by the framework's official authors/organization |
| `illustrative` | Classroom example or hypothetical scenario |

## Required article sections

Every `ConceptArticle` must contain non-empty text for:
- `summary` (40–80 words, original text — no AI filler)
- `sections.problem` — what organizational problem this addresses
- `sections.mechanism` — how it works
- `sections.itExample` — a concrete IT organization example
- `sections.howToApply` — practical application guidance
- `sections.strengths` — at least 2 items
- `sections.limits` — at least 2 items, including context failures
- `sections.whenNotToUse` — at least 1 item
- `sections.comparisons` — at least 1 related concept

## Prohibited patterns

1. **No anonymous AI-generated filler.** Every paragraph must be traceable to a source or marked `pedagogical-example`.
2. **No universal framework ranking.** Do not use color, score, or position to imply that any framework is universally superior.
3. **No invented citations.** Check DOI, edition, page number, and publication date before publishing.
4. **No copyrighted diagrams.** Use original SVG/instructional notation. Cite the original and link to it.
5. **No invented company examples.** Prefer fictional cases. Real companies require a sourced historical reference with date and attribution.
6. **No false precision.** Simulated metrics are labelled "illustrative." Observed metrics are labelled "input" with their source.

## Terminology rules

- English is the primary content language. Croatian is a planned locale.
- Framework proper names are unchanged: Team Topologies, Org Topologies, unFIX, LeSS, VSM, DORA.
- Org Topologies current codes: TASKS-1 through WHOLE-4 (4×4 grid). Legacy codes (Y0, C3, etc.) appear only in "Terminology changed" callouts.
- Search must normalize Croatian accents (ć → c, š → s, etc.) and case.
- Aliases and Croatian equivalents belong in `ConceptArticle.aliases`.

## Review process

- New articles start as `reviewStatus: 'draft'`
- After cross-checking with primary sources, change to `reviewStatus: 'verified'`
- When a primary source is updated or a framework releases a new version, change to `reviewStatus: 'needs-review'`
- `lastReviewed` must be an ISO date (YYYY-MM-DD)
