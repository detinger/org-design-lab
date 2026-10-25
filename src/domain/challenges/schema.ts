import type { SourceReference } from '@/domain/encyclopedia/schema';

export type ChallengeType =
  | 'single-select' | 'multi-select' | 'matching' | 'graph-edit'
  | 'model-diagnosis' | 'simulation' | 'scenario' | 'essay';

export interface RubricCriterion {
  id: string;
  description: string;
  /** Deterministic weights sum to 100; self-reflection criteria carry weight 0 */
  weight: number;
  grading: 'deterministic' | 'self-reflection' | 'teacher-review';
  /** Allow-listed evaluator id from the registry */
  evaluator?: string;
  params?: Record<string, unknown>;
  rationale: string;
}

export interface ChallengeDefinition {
  id: string;
  code: string;
  title: string;
  version: number;
  type: ChallengeType;
  difficulty: 'intro' | 'intermediate' | 'advanced';
  tags: string[];
  summary: string;
  instructions: string[];
  /** Case document the attempt starts from */
  initialDocumentId: string;
  /** A valid redesign shown on request; other designs can also score fully */
  referenceDocumentId?: string;
  rubric: RubricCriterion[];
  hints: Array<{ level: number; text: string }>;
  expectedConceptIds: string[];
  sources: SourceReference[];
  modelAnswer: string;
  timeTargetMinutes?: number;
}

export interface CriterionResult {
  criterionId: string;
  achieved: boolean | null;
  feedback: string;
}

export interface ChallengeGrade {
  challengeId: string;
  challengeVersion: number;
  criterionResults: CriterionResult[];
  /** Percentage over deterministic criteria only */
  score: number;
}
