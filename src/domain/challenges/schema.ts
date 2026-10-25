import type { SourceReference } from '@/domain/encyclopedia/schema';
import type { OrganizationDocument } from '@/domain/organization/schema';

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

/** Quiz: one or more multiple-choice questions rendered inline. */
export interface QuizScenario {
  kind: 'quiz';
  /** Optional context paragraph shown above the questions */
  context?: string;
  questions: Array<{
    id: string;
    prompt: string;
    options: Array<{ id: string; label: string }>;
    /** Multi-select questions have multiple correct ids */
    multiSelect?: boolean;
  }>;
}

/** Matching: connect left items to right items (each right used exactly once). */
export interface MatchingScenario {
  kind: 'matching';
  context?: string;
  leftItems: Array<{ id: string; label: string }>;
  rightItems: Array<{ id: string; label: string }>;
}

export type ExerciseScenario = QuizScenario | MatchingScenario;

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
  /** Case document the attempt starts from; omit for non-graph challenges */
  initialDocumentId?: string;
  /** A valid redesign shown on request; other designs can also score fully */
  referenceDocumentId?: string;
  /** Preferred Studio projection for graph-edit challenges. */
  studioView?: 'org-chart' | 'team-topologies' | 'architecture' | 'org-topologies' | 'made' | 'unfix' | 'less' | 'compare';
  /** Inline quiz or matching data for non-graph challenges */
  exerciseData?: ExerciseScenario;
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

/** Immutable record of one check/submit action, stored locally for progress history. */
export interface ChallengeAttempt {
  id: string;
  challengeId: string;
  challengeVersion: number;
  submittedAt: string;
  answers?: unknown;
  appliedDocumentSnapshot?: OrganizationDocument;
  criterionResults: CriterionResult[];
  score: number;
  reflection?: string;
}
