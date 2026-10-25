export type DesignProblem = 'flow' | 'structure' | 'governance' | 'culture' | 'uncertainty' | 'measurement' | 'ai';
export type DesignScope = 'team' | 'multi-team' | 'enterprise';
export type EnvironmentType = 'stable' | 'mixed' | 'uncertain';

export interface SelectionAnswers {
  problem: DesignProblem;
  scope: DesignScope;
  environment: EnvironmentType;
  regulated: boolean;
}

export interface FrameworkRecommendation {
  conceptId: string;
  score: number;
  reasons: string[];
  caution: string;
}

interface Rule {
  conceptId: string;
  problem: DesignProblem[];
  scope: DesignScope[];
  environment?: EnvironmentType[];
  regulated?: boolean;
  caution: string;
}

const RULES: Rule[] = [
  { conceptId: 'team-topologies', problem: ['flow', 'structure'], scope: ['team', 'multi-team'], caution: 'Team types and interaction modes do not determine strategy, funding, or culture.' },
  { conceptId: 'org-topologies', problem: ['structure', 'uncertainty'], scope: ['team', 'multi-team', 'enterprise'], caution: 'A mandate map is an assessment, not evidence that a target topology will work.' },
  { conceptId: 'kanban-method', problem: ['flow'], scope: ['team', 'multi-team'], caution: 'Visualizing work without explicit policies and WIP control changes little.' },
  { conceptId: 'toc-bottleneck', problem: ['flow'], scope: ['team', 'multi-team', 'enterprise'], caution: 'The constraint moves; optimizing it once is not a permanent design.' },
  { conceptId: 'scrum', problem: ['flow', 'uncertainty'], scope: ['team'], environment: ['mixed', 'uncertain'], caution: 'Scrum does not supply engineering practice, portfolio design, or multi-team structure.' },
  { conceptId: 'nexus', problem: ['flow', 'structure'], scope: ['multi-team'], environment: ['mixed', 'uncertain'], caution: 'Use only for several teams building one genuinely integrated product.' },
  { conceptId: 'less', problem: ['flow', 'structure'], scope: ['multi-team'], caution: 'LeSS requires product and team redesign; ceremonies alone preserve component silos.' },
  { conceptId: 'platform-engineering', problem: ['flow', 'structure'], scope: ['multi-team', 'enterprise'], caution: 'A platform must earn adoption through useful self-service, not central mandate.' },
  { conceptId: 'cynefin', problem: ['uncertainty'], scope: ['team', 'multi-team', 'enterprise'], environment: ['uncertain'], caution: 'Domain classification is contextual and can change; it is not a label for people.' },
  { conceptId: 'safe-to-fail-experiments', problem: ['uncertainty', 'culture'], scope: ['team', 'multi-team', 'enterprise'], environment: ['uncertain'], caution: 'Failure is not safe when harms fall on people without voice or recovery.' },
  { conceptId: 'schein-culture', problem: ['culture'], scope: ['team', 'multi-team', 'enterprise'], caution: 'Artifacts and survey averages do not establish shared basic assumptions.' },
  { conceptId: 'psychological-safety', problem: ['culture'], scope: ['team', 'multi-team'], caution: 'Safety supports candor; it does not mean comfort, consensus, or low standards.' },
  { conceptId: 'cobit', problem: ['governance'], scope: ['enterprise'], regulated: true, caution: 'Tailor objectives with design factors; do not implement COBIT as a complete checklist.' },
  { conceptId: 'iso-38500', problem: ['governance'], scope: ['enterprise'], regulated: true, caution: 'Principles clarify accountability but do not provide an implementation process.' },
  { conceptId: 'togaf', problem: ['governance', 'structure'], scope: ['enterprise'], caution: 'Configure architecture work to decisions; exhaustive artifacts can delay learning.' },
  { conceptId: 'space-framework', problem: ['measurement'], scope: ['team', 'multi-team', 'enterprise'], caution: 'Never collapse SPACE dimensions into an individual productivity score.' },
  { conceptId: 'evidence-based-management', problem: ['measurement', 'uncertainty'], scope: ['multi-team', 'enterprise'], environment: ['mixed', 'uncertain'], caution: 'Measures inform an experiment; feature output is not evidence of customer value.' },
  { conceptId: 'ai-governance-nist', problem: ['ai', 'governance'], scope: ['team', 'multi-team', 'enterprise'], regulated: true, caution: 'AI RMF use is voluntary guidance, not certification that a system is trustworthy.' },
  { conceptId: 'human-ai-teaming', problem: ['ai'], scope: ['team', 'multi-team'], caution: 'A human reviewer needs time, information, authority, and a viable alternative action.' },
];

export function selectFrameworks(answers: SelectionAnswers): FrameworkRecommendation[] {
  return RULES.map(rule => {
    let score = 0;
    const reasons: string[] = [];
    if (rule.problem.includes(answers.problem)) { score += 4; reasons.push(`Addresses the selected ${answers.problem} problem.`); }
    if (rule.scope.includes(answers.scope)) { score += 2; reasons.push(`Operates at ${answers.scope} scope.`); }
    if (rule.environment?.includes(answers.environment)) { score += 2; reasons.push(`Fits a ${answers.environment} environment.`); }
    if (answers.regulated && rule.regulated) { score += 2; reasons.push('Adds governance vocabulary relevant to a regulated setting.'); }
    return { conceptId: rule.conceptId, score, reasons, caution: rule.caution };
  }).filter(result => result.score >= 4).sort((a, b) => b.score - a.score || a.conceptId.localeCompare(b.conceptId)).slice(0, 5);
}

export const SELECTION_RULE_COUNT = RULES.length;
