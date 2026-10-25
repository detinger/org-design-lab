import MiniSearch from 'minisearch';
import type { ConceptArticle, TimelineEvent } from '@/domain/encyclopedia/schema';

import { classicalArticles } from './classical';
import { systemsArticles } from './systems';
import { modernOrgArticles } from './modern-org';
import { flowOpsArticles } from './flow-ops';
import { cultureArticles } from './culture';
import { strategyArticles } from './strategy';
import { governanceArticles } from './governance';
import { expandedArticles } from './expanded';

export const ALL_ARTICLES: ConceptArticle[] = [
  ...classicalArticles,
  ...systemsArticles,
  ...modernOrgArticles,
  ...flowOpsArticles,
  ...cultureArticles,
  ...strategyArticles,
  ...governanceArticles,
  ...expandedArticles,
];

export const ARTICLE_BY_ID = new Map<string, ConceptArticle>(
  ALL_ARTICLES.map(a => [a.id, a])
);

export function getArticle(id: string): ConceptArticle | undefined {
  return ARTICLE_BY_ID.get(id);
}

export function getArticlesByCategory(category: ConceptArticle['category']): ConceptArticle[] {
  return ALL_ARTICLES.filter(a => a.category === category);
}

export function getRelatedArticles(id: string): ConceptArticle[] {
  const article = ARTICLE_BY_ID.get(id);
  if (!article) return [];
  return article.linkedConceptIds
    .map(lid => ARTICLE_BY_ID.get(lid))
    .filter((a): a is ConceptArticle => a !== undefined);
}

// ─── Search (MiniSearch: fuzzy, prefix, accent-insensitive, alias-boosted) ───

const normalize = (term: string) =>
  term.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');

const searchIndex = new MiniSearch<ConceptArticle>({
  fields: ['title', 'aliasText', 'summary', 'authorText', 'category', 'kind', 'bodyText'],
  storeFields: ['id'],
  extractField: (doc, field) => {
    switch (field) {
      case 'aliasText':  return doc.aliases.join(' ');
      case 'authorText': return doc.authors.map(a => a.name).join(' ');
      case 'bodyText':   return [doc.sections.problem, doc.sections.mechanism, ...doc.sections.strengths].join(' ');
      default:           return String((doc as unknown as Record<string, unknown>)[field] ?? '');
    }
  },
  processTerm: term => normalize(term),
  searchOptions: {
    boost: { title: 4, aliasText: 3, authorText: 2, summary: 1.5 },
    prefix: true,
    fuzzy: 0.2,
    combineWith: 'AND',
  },
});
searchIndex.addAll(ALL_ARTICLES);

export function searchArticles(query: string): ConceptArticle[] {
  if (!query.trim()) return ALL_ARTICLES;
  return searchIndex
    .search(query)
    .map(r => ARTICLE_BY_ID.get(r.id as string))
    .filter((a): a is ConceptArticle => a !== undefined);
}

// ─── Historical timeline ──────────────────────────────────────────────────────

const _timelineData = [
  {
    id: 'te-taylor-1911',
    year: 1911,
    decade: '1910s',
    title: 'Scientific Management published',
    description: 'Taylor publishes "The Principles of Scientific Management," founding systematic industrial management and time-and-motion studies.',
    category: 'classic',
    conceptId: 'scientific-management',
    significance: 'major',
  },
  {
    id: 'te-fayol-1916',
    year: 1916,
    decade: '1910s',
    title: 'General and Industrial Management (Fayol)',
    description: 'Fayol publishes his synthesis of administrative principles — unity of command, scalar chain, span of control — establishing management as a distinct discipline.',
    category: 'classic',
    conceptId: 'administrative-principles-fayol',
    significance: 'major',
  },
  {
    id: 'te-weber-1922',
    year: 1922,
    decade: '1920s',
    title: 'Weber\'s Economy and Society published',
    description: 'Weber\'s analysis of bureaucracy and rational-legal authority published posthumously. Sets the conceptual foundation for understanding formal organisations.',
    category: 'classic',
    conceptId: 'bureaucracy-weber',
    significance: 'major',
  },
  {
    id: 'te-hawthorne-1932',
    year: 1932,
    decade: '1930s',
    title: 'Hawthorne Studies concluded',
    description: 'Elton Mayo\'s analysis of the Hawthorne experiments shifts management attention to social and psychological factors — founding the Human Relations movement.',
    category: 'human',
    significance: 'major',
  },
  {
    id: 'te-barnard-1938',
    year: 1938,
    decade: '1930s',
    title: 'The Functions of the Executive (Barnard)',
    description: 'Chester Barnard emphasises informal organisation, acceptance theory of authority, and executive moral responsibility. Bridges classical and human relations approaches.',
    category: 'classic',
    significance: 'notable',
  },
  {
    id: 'te-drucker-1954',
    year: 1954,
    decade: '1950s',
    title: 'The Practice of Management (Drucker)',
    description: 'Drucker introduces Management by Objectives (MBO) and establishes management as a profession requiring its own disciplines.',
    category: 'classic',
    conceptId: 'knowledge-worker',
    significance: 'major',
  },
  {
    id: 'te-toyota-1950s',
    year: 1950,
    decade: '1950s',
    title: 'Toyota Production System emerges',
    description: 'Taiichi Ohno and Eiji Toyoda develop just-in-time production, kanban signals, and jidoka — the foundational practices of the Toyota Production System later called Lean.',
    category: 'agile',
    conceptId: 'lean-thinking',
    significance: 'major',
  },
  {
    id: 'te-ashby-1956',
    year: 1956,
    decade: '1950s',
    title: 'Law of Requisite Variety (Ashby)',
    description: 'Ashby publishes "An Introduction to Cybernetics," introducing the Law of Requisite Variety — a cybernetic foundation for organisational complexity management.',
    category: 'systems',
    conceptId: 'ashby-requisite-variety',
    significance: 'major',
  },
  {
    id: 'te-burns-stalker-1961',
    year: 1961,
    decade: '1960s',
    title: 'The Management of Innovation (Burns & Stalker)',
    description: 'Burns and Stalker describe mechanistic and organic structures as situationally appropriate alternatives — founding contingency theory.',
    category: 'classic',
    conceptId: 'contingency-theory',
    significance: 'major',
  },
  {
    id: 'te-conway-1968',
    year: 1968,
    decade: '1960s',
    title: 'Conway\'s Law published',
    description: 'Melvin Conway publishes "How Do Committees Invent?" — his observation that system design mirrors communication structure, later verified empirically.',
    category: 'systems',
    conceptId: 'conways-law',
    significance: 'major',
  },
  {
    id: 'te-beer-vsm-1972',
    year: 1972,
    decade: '1970s',
    title: 'Viable System Model (Beer)',
    description: 'Stafford Beer publishes "The Brain of the Firm," presenting the Viable System Model and applying cybernetics to organisational design.',
    category: 'systems',
    conceptId: 'vsm-beer',
    significance: 'major',
  },
  {
    id: 'te-mintzberg-1979',
    year: 1979,
    decade: '1970s',
    title: 'The Structuring of Organizations (Mintzberg)',
    description: 'Mintzberg synthesises contingency research into five structural configurations, providing the most comprehensive taxonomy of organisational archetypes.',
    category: 'classic',
    conceptId: 'mintzberg-structures',
    significance: 'major',
  },
  {
    id: 'te-goldratt-1984',
    year: 1984,
    decade: '1980s',
    title: 'The Goal published (Goldratt)',
    description: 'Eliyahu Goldratt publishes "The Goal," presenting the Theory of Constraints via narrative format — focus on the single binding constraint that limits throughput.',
    category: 'agile',
    conceptId: 'toc-bottleneck',
    significance: 'major',
  },
  {
    id: 'te-schein-1985',
    year: 1985,
    decade: '1980s',
    title: 'Organizational Culture and Leadership (Schein)',
    description: 'Schein publishes the three-level culture model — artifacts, espoused values, basic assumptions — establishing the structural analysis of organisational culture.',
    category: 'culture',
    conceptId: 'schein-culture',
    significance: 'major',
  },
  {
    id: 'te-senge-1990',
    year: 1990,
    decade: '1990s',
    title: 'The Fifth Discipline (Senge)',
    description: 'Senge\'s synthesis of learning organisation disciplines brings systems thinking, mental models, and shared vision into mainstream management practice.',
    category: 'systems',
    conceptId: 'senge-learning-organization',
    significance: 'major',
  },
  {
    id: 'te-lean-thinking-1996',
    year: 1996,
    decade: '1990s',
    title: 'Lean Thinking published',
    description: 'Womack and Jones generalise the Toyota Production System into five principles applicable to all industries, coining "Lean Thinking."',
    category: 'agile',
    conceptId: 'lean-thinking',
    significance: 'major',
  },
  {
    id: 'te-edmondson-1999',
    year: 1999,
    decade: '1990s',
    title: 'Psychological Safety research (Edmondson)',
    description: 'Edmondson publishes her foundational paper on psychological safety in work teams, demonstrating the group-level nature of interpersonal risk climate.',
    category: 'culture',
    conceptId: 'psychological-safety',
    significance: 'major',
  },
  {
    id: 'te-agile-2001',
    year: 2001,
    decade: '2000s',
    title: 'Agile Manifesto',
    description: 'Seventeen software practitioners publish the Manifesto for Agile Software Development at Snowbird, Utah — establishing four values and twelve principles.',
    category: 'agile',
    conceptId: 'agile-manifesto',
    significance: 'major',
  },
  {
    id: 'te-cynefin-2007',
    year: 2007,
    decade: '2000s',
    title: 'Cynefin in Harvard Business Review',
    description: 'Snowden and Boone publish "A Leader\'s Framework for Decision Making" in HBR — bringing Cynefin\'s sense-making domains to a mainstream management audience.',
    category: 'systems',
    conceptId: 'cynefin',
    significance: 'major',
  },
  {
    id: 'te-kanban-2010',
    year: 2010,
    decade: '2010s',
    title: 'Kanban: Evolutionary Change for Knowledge Work',
    description: 'David Anderson publishes the Kanban Method, adapting Toyota\'s pull system to software and IT with WIP limits, flow metrics, and evolutionary change principles.',
    category: 'agile',
    conceptId: 'kanban-method',
    significance: 'notable',
  },
  {
    id: 'te-devops-2016',
    year: 2016,
    decade: '2010s',
    title: 'The DevOps Handbook',
    description: 'Kim, Humble, Willis, and Debois publish The DevOps Handbook, synthesising seven years of State of DevOps research into a comprehensive guide.',
    category: 'it-operations',
    conceptId: 'devops',
    significance: 'major',
  },
  {
    id: 'te-accelerate-2018',
    year: 2018,
    decade: '2010s',
    title: 'Accelerate published (Forsgren et al.)',
    description: 'Forsgren, Humble, and Kim publish research-backed DORA metrics and capability model — the strongest empirical foundation for DevOps and organisational performance measurement.',
    category: 'measurement',
    conceptId: 'dora-metrics',
    significance: 'major',
  },
  {
    id: 'te-team-topologies-2019',
    year: 2019,
    decade: '2010s',
    title: 'Team Topologies published',
    description: 'Skelton and Pais publish Team Topologies — four team types and three interaction modes operationalising Conway\'s Law for product-oriented IT organisations.',
    category: 'org-design',
    conceptId: 'team-topologies',
    significance: 'major',
  },
  {
    id: 'te-backstage-2020',
    year: 2020,
    decade: '2020s',
    title: 'Spotify open-sources Backstage',
    description: 'Spotify open-sources Backstage, their internal developer portal, catalysing the platform engineering movement and internal developer platform (IDP) category.',
    category: 'it-operations',
    conceptId: 'platform-engineering',
    significance: 'notable',
  },
  {
    id: 'te-trist-1951',
    year: 1951,
    decade: '1950s',
    title: 'Longwall coal-mining study (Trist & Bamforth)',
    description: 'Tavistock researchers show that mechanisation which breaks up self-regulating work groups can undermine performance — the founding study of sociotechnical systems.',
    category: 'systems',
    conceptId: 'sociotechnical-systems',
    significance: 'major',
  },
  {
    id: 'te-little-1961',
    year: 1961,
    decade: '1960s',
    title: "Proof of Little's Law",
    description: 'John Little publishes a general proof that average items in a stable system equal arrival rate times average time in system (L = λW).',
    category: 'measurement',
    conceptId: 'littles-law',
    significance: 'notable',
  },
  {
    id: 'te-weill-ross-2004',
    year: 2004,
    decade: '2000s',
    title: 'IT Governance decision rights (Weill & Ross)',
    description: 'Weill and Ross frame IT governance as the allocation of decision rights and accountability across five technology decision domains.',
    category: 'governance',
    conceptId: 'it-governance',
    significance: 'notable',
  },
  {
    id: 'te-appelo-2011',
    year: 2011,
    decade: '2010s',
    title: 'Management 3.0 published',
    description: 'Jurgen Appelo proposes a complexity-informed role for managers in agile organisations, including graded delegation of decision authority.',
    category: 'agile',
    conceptId: 'management-3-0',
    significance: 'minor',
  },
  {
    id: 'te-sre-book-2016',
    year: 2016,
    decade: '2010s',
    title: 'Site Reliability Engineering book',
    description: 'Google engineers publish an account of SRE — SLOs, error budgets and toil limits — making a long-running internal practice widely available.',
    category: 'it-operations',
    conceptId: 'site-reliability-engineering',
    significance: 'notable',
  },
];

export const TIMELINE_EVENTS: TimelineEvent[] = (_timelineData as TimelineEvent[]).sort((a, b) => a.year - b.year);
