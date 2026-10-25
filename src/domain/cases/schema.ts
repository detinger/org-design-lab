export type CaseMode = 'guided' | 'unguided';

export interface CaseStudy {
  id: string;
  title: string;
  scale: string;
  summary: string;
  sourceStatus: 'fictional';
  context: string;
  strategy: string[];
  workstreams: string[];
  constraints: string[];
  risks: string[];
  symptoms: string[];
  groundTruthHints: string[];
  suggestedExperiments: string[];
  discussionQuestions: string[];
  conceptIds: string[];
  modes: CaseMode[];
  initialDocumentId: string;
  targetDocumentId?: string;
  simulationScenarioId?: string;
}
