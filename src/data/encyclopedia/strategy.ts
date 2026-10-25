import type { ConceptArticle } from '@/domain/encyclopedia/schema';

export const strategyArticles: ConceptArticle[] = [
  {
    id: 'okr',
    title: 'Objectives and Key Results (OKR)',
    aliases: ['OKR', 'Objectives and key results', 'Andy Grove', 'John Doerr', 'Ciljevi i ključni rezultati'],
    summary: 'OKRs are a goal-setting framework developed at Intel by Andy Grove and popularised at Google by John Doerr. An Objective is a qualitative, inspiring goal; Key Results are three to five quantitative measures that indicate progress toward the objective. OKRs cascade across the organisation, are typically quarterly, are separate from compensation, and include explicit "moonshot" targets (70% achievement is the target, not failure).',
    category: 'strategy',
    kind: 'method',
    historicalPeriod: '1970s (Intel); 1999–present (Google popularisation)',
    authors: [
      { name: 'Andy Grove', role: 'originated at Intel in the 1970s' },
      { name: 'John Doerr', role: 'introduced to Google 1999; wrote "Measure What Matters"' },
    ],
    primarySources: [
      { title: 'Measure What Matters', authorOrOrganization: 'Doerr, J.', year: 2018, sourceType: 'book' },
      { title: 'High Output Management', authorOrOrganization: 'Grove, A.', year: 1983, sourceType: 'book', note: 'Describes MBO-by-objectives approach that became OKR' },
    ],
    supplementalSources: [],
    courseAnchors: [{ document: 'Moderni pristupi menadžmentu u IT-u', pages: [54, 55] }],
    evidenceClass: 'practitioner',
    sections: {
      problem: 'Management by objectives (MBO, Drucker) linked goal attainment to performance ratings and compensation, creating incentives to set easily achievable goals. Organisations needed a framework that encouraged ambitious goal-setting, transparent alignment across levels, and separation of goal evaluation from compensation decisions.',
      mechanism: 'OKR structure: Objective (what we want to achieve — qualitative, inspiring, time-bounded) + 3–5 Key Results (how we know we have achieved it — quantitative, binary or scalar). Cascade: company OKRs inform team OKRs; team OKRs inform individual OKRs; bottom-up OKRs are negotiated and aligned. Scoring: key results scored 0–1.0; target is 0.6–0.7 (70%). Consistent 1.0 scores indicate goals were not ambitious enough. Separation from compensation: OKR scores are not used directly in performance reviews (Doerr and Grove are both explicit on this). Cadence: typically quarterly OKRs with annual or multi-year strategic OKRs.',
      itExample: 'An IT platform team: Objective — "Become the most trusted internal platform provider in the company." Key Results: (1) Stream-aligned team NPS for platform services reaches +40 (baseline +5). (2) Mean time to provision a new production service drops from 5 days to 2 hours. (3) 80% of stream-aligned teams use the CI/CD golden path with zero bespoke pipeline exceptions. These are outcome-focused, measurable, and aspirational — at 70% achievement they still represent significant progress.',
      howToApply: 'Distinguish OKRs from tasks (OKRs measure outcomes, not activities) and from KPIs (KPIs track ongoing business health; OKRs track change initiatives). Write key results that would be meaningful even if the team achieved them in unexpected ways — if you can achieve the KR by gaming the metric, the KR is wrong. Decouple OKR scoring from compensation to prevent conservative goal-setting. Start with company or department OKRs before cascading — without clear strategic context, team OKRs drift.',
      strengths: [
        'Transparency: public OKRs enable cross-team alignment and surfacing of conflicts',
        'Aspirational framing: scoring at 70% signals healthy stretch and makes 100% a warning signal',
        'Outcome focus: forces the question "what would change for customers or the business?" rather than "what will we build?"',
      ],
      limits: [
        'OKRs require skilled facilitation to distinguish outcomes from outputs — badly written OKRs are activity lists with numbers attached',
        'The quarterly cadence may be too slow for fast-changing product contexts and too fast for cultural or capability change',
        'Decoupling from compensation is culturally difficult — many organisations claim to decouple while implicitly tying OKR scores to promotions',
        'OKRs were developed at technology companies with specific cultural contexts; direct adoption in regulated, hierarchical, or compliance-driven organisations requires significant adaptation',
      ],
      comparisons: [
        'OKR is Drucker\'s MBO adapted for transparency and ambition — same goal-setting logic, different incentive structure',
        'Beyond Budgeting explicitly replaces fixed-target annual goals with relative targets and rolling forecasts — contrasts with OKR\'s quarterly commitments',
        'Team Topologies uses OKR-like outcome definition for stream-aligned teams to define "team mission"',
      ],
      whenNotToUse: [
        'Do not introduce OKRs without decoupling them from compensation — the incentive structure defeats the purpose',
        'Avoid OKRs as a substitute for clear product strategy — OKRs cannot substitute for a coherent product vision and market understanding',
      ],
      misconceptions: [
        '"OKR is the same as KPI" — KPIs are ongoing health metrics; OKRs are change-initiative targets; both are needed but for different purposes',
        '"100% OKR completion means success" — in Doerr\'s model, consistent 100% completion means goals were set too conservatively; 70% is the design target',
      ],
    },
    linkedConceptIds: ['knowledge-worker', 'team-topologies', 'star-model'],
    visualizations: [],
    exercises: [],
    lastReviewed: '2026-10-24',
    provenance: ['primary-source-verified'],
    reviewStatus: 'verified',
  },

  {
    id: 'kanban-method',
    title: 'Kanban Method',
    aliases: ['Kanban', 'WIP limits', 'Flow', 'David Anderson Kanban', 'Kanban metoda', 'Vizualno upravljanje'],
    summary: 'David Anderson\'s Kanban Method (2010) adapts Toyota\'s kanban signal system for knowledge work. It starts with visualising existing workflow, limiting Work-in-Progress (WIP) to expose and address bottlenecks, and managing flow. Kanban is explicitly an evolutionary change management method — it does not prescribe a new process but improves the existing one incrementally.',
    category: 'agile',
    kind: 'method',
    historicalPeriod: '2004–present',
    authors: [{ name: 'David J. Anderson', role: 'Kanban Method originator' }],
    primarySources: [
      { title: 'Kanban: Successful Evolutionary Change for Your Technology Business', authorOrOrganization: 'Anderson, D. J.', year: 2010, sourceType: 'book' },
    ],
    supplementalSources: [
      { title: 'Actionable Agile Metrics for Predictability', authorOrOrganization: 'Vacanti, D.', year: 2015, sourceType: 'book', note: 'Flow metrics in depth' },
    ],
    courseAnchors: [{ document: 'Moderni pristupi menadžmentu u IT-u', pages: [24, 25] }],
    evidenceClass: 'practitioner',
    sections: {
      problem: 'Teams push too much work into the system simultaneously — developers have 8 active tasks, stories are "in progress" for weeks, and nobody knows when anything will be done. Variability and multitasking create unpredictability and prevent learning. How can teams improve flow without a disruptive process overhaul?',
      mechanism: 'Six core practices of Kanban: (1) Visualise — make all work items and their state visible on a board. (2) Limit WIP — impose explicit limits on work in each column; this forces a choice when the limit is hit. (3) Manage flow — track cycle time, throughput, and flow efficiency; use cumulative flow diagrams. (4) Make policies explicit — document the rules for moving work through the system. (5) Implement feedback loops — regular cadences: daily standup (team), replenishment meeting (backlog), delivery planning, service delivery review (metrics). (6) Improve collaboratively, evolve experimentally. Little\'s Law: average cycle time = average WIP / average throughput. WIP limits directly reduce average cycle time.',
      itExample: 'Illustrative scenario (numbers invented for teaching): a security review team has no WIP limit and about 45 items "in review", finishing roughly 2 per day. By Little\'s Law (average WIP ≈ throughput × average cycle time, under stable-flow assumptions), items spend around 3 weeks in review. If a WIP limit of 5 were introduced and throughput stayed the same, average cycle time would fall towards 2–3 days. In practice the limit also exposes why work stalls — for example, requests arriving with missing information — which may lead the team to add an intake policy.',
      howToApply: 'Start by mapping your current workflow honestly — including queues and waiting states, not just active work. Count actual WIP. Apply a WIP limit that is slightly below current WIP (causing discomfort but not impossible). Monitor the reaction: items that cannot enter the system because WIP is full reveal what needs to be done next. Track cycle time and throughput as primary metrics. Make policies explicit: what does "done" mean? Who has authority to move items? How is urgent work handled?',
      strengths: [
        'Non-prescriptive — starts from the existing process rather than requiring a full methodological overhaul',
        'Little\'s Law provides a quantitative foundation for the relationship between WIP, throughput, and cycle time',
        'Flow metrics (cycle time, throughput, WIP) are measurable and lead to predictability improvements',
      ],
      limits: [
        'WIP limits require organisational discipline to enforce — teams and managers frequently override limits for "urgent" items',
        'Kanban does not address whether the right things are being built — it improves delivery of what is in the backlog',
        'The Kanban method focuses on the existing system; it may preserve dysfunctional structures that should be eliminated',
      ],
      comparisons: [
        'Lean provides the theoretical foundation (pull, flow, waste) that Kanban operationalises for knowledge work',
        'Scrum provides time-boxes and ceremonies; Kanban provides continuous flow and explicit WIP limits; teams often combine both (Scrumban)',
        'TOC\'s constraint analysis complements Kanban — identify the constraint (TOC), then apply WIP limits specifically at the constraint (Kanban)',
      ],
      whenNotToUse: [
        'Kanban alone is insufficient for product discovery — it manages delivery flow, not what should be built',
        'Do not apply Kanban as a status tracking system without WIP limits — a board without WIP limits is a task list, not a pull system',
      ],
      misconceptions: [
        '"Kanban means a board" — the board is just the visualisation; the method requires WIP limits, flow management, and feedback loops',
        '"Kanban has no planning" — Kanban has explicit planning cadences; it uses a pull-based replenishment meeting rather than fixed-scope sprint planning',
      ],
    },
    linkedConceptIds: ['lean-thinking', 'toc-bottleneck', 'devops', 'agile-manifesto'],
    visualizations: [],
    exercises: [],
    lastReviewed: '2026-10-24',
    provenance: ['lecture-derived', 'primary-source-verified'],
    reviewStatus: 'verified',
  },
];
