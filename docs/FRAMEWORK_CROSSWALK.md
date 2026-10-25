# Framework Crosswalk

This document maps how the same organizational entity appears across different lenses.

## Entity type mapping

| Canonical kind | Team Topologies lens | Org Topologies lens | unFIX lens | LeSS lens | Reporting lens |
|---|---|---|---|---|---|
| `team` | optional team type (stream-aligned/platform/enabling/complicated-subsystem) | optional work/skills mandate placement | may be modeled separately as a Crew when the evidence supports it | optional feature/component team mapping | optional reporting parent |
| `department` | (no direct equivalent) | can be assessed as a unit; no automatic grouping inference | no automatic Base equivalence | no automatic Requirement Area equivalence | reports to division |
| `platform-group` | platform team | usually CAPS-3 or WHOLE-3/4 | Platform Crew or Platform Base | (not LeSS-native) | reports to org |
| `forum` | (not modeled in TT) | (not modeled in OT) | one of ten Forum types inside a Base | no automatic equivalence | no reporting line implied |
| `person-role` | (not modeled directly) | (not modeled directly) | Captain/Chair/Chief | Product Owner (PO), Scrum Master (SM) | reports to manager |
| `ai-agent` | treated as a team member with bounded mandate | (no current official model) | (experimental) | (not in current LeSS spec) | accountable owner required |

## Relation type mapping

| Canonical `RelationKind` | Meaning | Appears in TT? | Appears in OT? | Appears in unFIX? |
|---|---|---|---|---|
| `reports-to` | Formal authority/reporting | No | No | No (unFIX uses governance crew, not line reports) |
| `depends-on` | Technical dependency | Signals TT interaction opportunity | Informs mandate | Informs Base/Crew scope |
| `provides-service` | Service contract | Becomes `x-as-a-service` interaction | (not modeled directly) | Platform/Partnership Crew |
| `collaborates-with` | Active joint work | `collaboration` interaction mode | (not modeled) | Crew-to-Crew cooperation |
| `facilitates` | Capability development | `facilitating` interaction mode | (not modeled) | Facilitation Crew role |
| `member-of` | Membership in forum/community | (not modeled) | (not modeled) | Forum membership |
| `owns` | Product/capability ownership | Key for TT stream-aligned justification | Key for work mandate assessment | Base ownership |

## Partial mapping states

A mapping is always **partial**: a unit that has a TT type does not automatically have an OT cell, Crew type, or LeSS team type. When data is insufficient:
- OT cell shows `Unmapped — add ownership/mandate data`
- TT type shows `Unclassified — assign type in Team Topologies view`
- unFIX pattern shows `Unknown — no Crew type assigned`
- LeSS mapping shows `Insufficient data`

Never auto-infer a mapping. The confidence/review state must be explicitly set.

## Org Topologies current terminology (verified 2026-10-25)

The 4×4 grid uses `{WORK_MANDATE}-{SKILLS_LEVEL}` codes:

| | Functional (1) | Multi-Skill (2) | End-to-End (3) | Expanding (4) |
|---|---|---|---|---|
| **Tasks (1)** | TASKS-1 | TASKS-2 | TASKS-3 | TASKS-4 |
| **Capabilities (2)** | CAPS-1 | CAPS-2 | CAPS-3 | CAPS-4 |
| **Partial Solution (3)** | PART-1 | PART-2 | PART-3 | PART-4 |
| **Whole Solution (4)** | WHOLE-1 | WHOLE-2 | WHOLE-3 | WHOLE-4 |

Legacy course slide codes (Y0, A2, B3, C3, etc.) are **pre-2025 terminology**. See the "Terminology changed" callout in the Org Topologies encyclopedia article.

**Source:** https://www.orgtopologies.com/glossary — accessed 2026-10-25.
