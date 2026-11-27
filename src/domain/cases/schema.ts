/**
 * Read-and-decide case studies: a fictional organisation, its current structure as a readable
 * table, and a short sequence of decisions with reasoned feedback on every option.
 */

export interface CaseUnit {
  name: string;
  kind: 'team' | 'group' | 'person' | 'service' | 'ai';
  mission?: string;
  /** Names of other units this one waits on (tickets, approvals, hand-offs). */
  waitsFor?: string[];
}

export interface CaseOption {
  id: string;
  label: string;
  verdict: 'strong' | 'defensible' | 'weak';
  feedback: string;
}

export interface CaseDecision {
  id: string;
  title: string;
  situation: string;
  question: string;
  options: CaseOption[];
  takeaway: string;
  conceptIds?: string[];
}

export interface CaseStudy {
  id: string;
  title: string;
  /** The one-line question the case answers; shown on cards and as the Home CTA. */
  hook: string;
  scale: string;
  summary: string;
  level: 'core' | 'advanced';
  sourceStatus: 'fictional';
  context: string;
  strategy: string[];
  constraints: string[];
  /** The current organisation, shown as a readable table. */
  structure: { note?: string; units: CaseUnit[] };
  symptoms: string[];
  /** 3–4 decisions, walking diagnosis → structural choice → interaction/governance → safe test. */
  decisions: CaseDecision[];
  debrief: { paragraphs: string[]; limits: string[]; prompts: string[] };
  conceptIds: string[];
  lessonIds?: string[];
}
