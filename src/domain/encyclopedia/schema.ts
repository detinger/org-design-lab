export type ConceptCategory =
  | 'classic'
  | 'human'
  | 'systems'
  | 'strategy'
  | 'agile'
  | 'it-operations'
  | 'org-design'
  | 'culture'
  | 'governance'
  | 'measurement'
  | 'ai';

export type ConceptKind =
  | 'theory'
  | 'model'
  | 'framework'
  | 'principle'
  | 'method'
  | 'metric'
  | 'person'
  | 'pattern';

export type EvidenceClass =
  | 'research'
  | 'theory'
  | 'practitioner'
  | 'official-framework'
  | 'illustrative';

export type ProvenanceLabel =
  | 'lecture-derived'
  | 'primary-source-verified'
  | 'pedagogical-example';

export type ReviewStatus = 'draft' | 'verified' | 'needs-review';

export interface SourceReference {
  title: string;
  authorOrOrganization: string;
  year?: number;
  url?: string;
  doi?: string;
  sourceType: 'book' | 'paper' | 'standard' | 'official' | 'lecture';
  note?: string;
}

export interface ConceptSections {
  problem: string;
  mechanism: string;
  itExample: string;
  howToApply: string;
  strengths: string[];
  limits: string[];
  comparisons: string[];
  whenNotToUse: string[];
  misconceptions: string[];
}

export interface ConceptArticle {
  id: string;
  title: string;
  aliases: string[];
  summary: string;
  category: ConceptCategory;
  kind: ConceptKind;
  historicalPeriod?: string;
  authors: Array<{ name: string; role?: string }>;
  primarySources: SourceReference[];
  supplementalSources: SourceReference[];
  courseAnchors?: Array<{ document: string; pages: number[] }>;
  evidenceClass: EvidenceClass;
  sections: ConceptSections;
  linkedConceptIds: string[];
  visualizations: string[];
  exercises: string[];
  versionLabel?: string;
  lastReviewed: string;
  provenance: ProvenanceLabel[];
  reviewStatus: ReviewStatus;
}

// ─── Learning domain ─────────────────────────────────────────────────────────

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  conceptIds: string[];
  durationMinutes: number;
  body: LessonBlock[];
  quiz?: QuizQuestion[];
  studioPrompt?: string;
  challengeId?: string;
}

export type LessonBlock =
  | { kind: 'text';     content: string }
  | { kind: 'heading';  level: 2 | 3; text: string }
  | { kind: 'callout';  variant: 'info' | 'warning' | 'recommendation'; title?: string; content: string }
  | { kind: 'list';     ordered: boolean; items: string[] }
  | { kind: 'quote';    text: string; attribution: string }
  | { kind: 'concept-link'; conceptId: string; label?: string }
  /** A "try it" hand-off to another page: a case, a challenge or a stand-alone visualization. */
  | { kind: 'studio-link';  label: string; description: string; to: string }
  /** An interactive visualization rendered inline in the lesson (id from the visualization registry). */
  | { kind: 'interactive';  vizId: string; caption?: string };

export interface LearningPath {
  id: string;
  title: string;
  description: string;
  effortHours: number;
  prerequisitePathIds: string[];
  lessonIds: string[];
  capstoneConceptId?: string;
  capstoneChallengeId?: string;
}

// ─── Timeline domain ──────────────────────────────────────────────────────────

export interface TimelineEvent {
  id: string;
  year: number;
  decade: string;
  title: string;
  description: string;
  category: ConceptCategory;
  conceptId?: string;
  significance: 'major' | 'notable' | 'minor';
}
