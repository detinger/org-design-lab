import type { ConceptArticle } from '@/domain/encyclopedia/schema';

export const governanceArticles: ConceptArticle[] = [
  {
    id: 'it-governance',
    title: 'IT Governance',
    aliases: ['IT governance', 'Corporate governance of IT', 'ISO/IEC 38500', 'COBIT', 'Decision rights', 'Upravljanje IT-om', 'IT upravljanje'],
    summary: 'IT governance defines who has the right to make which technology decisions, how those decisions are evaluated, and how the organisation knows they are being carried out. It is distinct from IT management: governance directs and monitors, management plans and executes. Major references include Weill & Ross\'s decision-rights framework, ISO/IEC 38500 and ISACA\'s COBIT.',
    category: 'governance',
    kind: 'framework',
    historicalPeriod: '1990s–present',
    authors: [{ name: 'Peter Weill', role: 'decision-rights framework' }, { name: 'Jeanne W. Ross', role: 'decision-rights framework' }],
    primarySources: [
      { title: 'IT Governance: How Top Performers Manage IT Decision Rights for Superior Results', authorOrOrganization: 'Weill, P. & Ross, J. W.', year: 2004, sourceType: 'book' },
      { title: 'ISO/IEC 38500 — Governance of IT for the organization', authorOrOrganization: 'ISO/IEC JTC 1', sourceType: 'standard', note: 'First published 2008 and revised since; cite the edition you use.' },
      { title: 'COBIT 2019 Framework', authorOrOrganization: 'ISACA', year: 2018, url: 'https://www.isaca.org/resources/cobit', sourceType: 'official' },
    ],
    supplementalSources: [],
    evidenceClass: 'practitioner',
    versionLabel: 'ISO/IEC 38500 and COBIT are versioned — check the current edition before citing details',
    sections: {
      problem: 'Technology decisions are made everywhere in an organisation — architecture choices in teams, investment choices in boards, risk acceptance in operations. Without explicit decision rights, important decisions are made by whoever happens to be in the room, accountability is unclear, and leaders cannot tell whether technology spending serves the strategy.',
      mechanism: 'ISO/IEC 38500 frames governance as a cycle: the governing body Evaluates current and future use of IT, Directs the preparation and implementation of plans and policies, and Monitors conformance and performance. Weill & Ross focus on decision rights: for each decision domain (IT principles, architecture, infrastructure, business application needs, investment and prioritisation) they ask who provides input and who decides, and name recurring patterns such as business monarchy, IT monarchy, federal, duopoly and feudal arrangements. COBIT adds a catalogue of governance and management objectives with associated practices.',
      itExample: 'Illustrative scenario: a university IT department lets each faculty buy its own cloud services (a feudal pattern for application needs) while a central architecture board decides infrastructure standards (an IT monarchy). Governance problems appear at the seam: faculties sign contracts that the central team must later secure and integrate. A redesign might keep faculty choice of applications but add a federal decision for anything that stores student data — input from both sides, a named decision-maker, and a monitoring step.',
      howToApply: 'List the recurring technology decisions that matter (what to fund, which platforms are standard, who may accept security risk, who can deploy to production). For each, record who gives input, who decides, and how the outcome is monitored. Look for decisions nobody owns and decisions owned twice. Compare the pattern with the organisation\'s strategy: a highly standardised operating model needs more central decision rights than a portfolio of autonomous units.',
      strengths: [
        'Separates "who decides" from "who does the work", which makes accountability discussable',
        'Gives boards and executives a vocabulary for overseeing technology without managing it day to day',
        'Standards and frameworks support audit and regulatory compliance',
      ],
      limits: [
        'Frameworks such as COBIT are large; organisations often implement the documentation without changing actual decision behaviour',
        'Decision-rights tables describe formal authority, not the informal influence that frequently determines outcomes',
        'Heavy central governance can slow delivery when applied uniformly to low-risk and high-risk decisions alike',
      ],
      comparisons: [
        'Builds on Weber\'s rational-legal authority: rules and roles rather than persons legitimise decisions',
        'Ashby\'s law explains why a single central board cannot approve every change in a high-variety environment',
        'The Star Model treats decision rights as one of several design levers that must fit together',
      ],
      whenNotToUse: [
        'Do not adopt a full governance framework as a project deliverable in a small organisation where a short decision-rights agreement would do',
        'Avoid using governance controls as a substitute for building trust and capability in teams',
      ],
      misconceptions: [
        '"Governance is the same as management" — governance sets direction and monitors; management plans, builds and runs',
        '"More control means better governance" — governance quality is about fit between decision rights and strategy, not the number of approval gates',
      ],
    },
    linkedConceptIds: ['bureaucracy-weber', 'ashby-requisite-variety', 'star-model', 'vsm-beer'],
    visualizations: [],
    exercises: [],
    lastReviewed: '2026-10-24',
    provenance: ['pedagogical-example'],
    reviewStatus: 'draft',
  },
];
