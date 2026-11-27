import { BookOpen, Boxes, Landmark, RefreshCcw, Workflow, type LucideIcon } from 'lucide-react';
import { ALL_PATHS } from '@/data/learning/paths';

/** One tone and icon per learning path, used the same way on every Learn page (ModSimCompass convention). */
const BY_PATH: Record<string, { tone: string; icon: LucideIcon }> = {
  foundations: { tone: 'tone-blue', icon: Landmark },
  'modern-toolkits': { tone: 'tone-teal', icon: Boxes },
  'systems-culture-change': { tone: 'tone-purple', icon: RefreshCcw },
  'flow-governance-ai': { tone: 'tone-brown', icon: Workflow },
};

export const LEARN_TONE = 'tone-purple';
export const PRACTICE_TONE = 'tone-green';

export function pathLook(pathId: string | undefined): { tone: string; icon: LucideIcon; index: number } {
  const index = ALL_PATHS.findIndex(p => p.id === pathId);
  const look = (pathId && BY_PATH[pathId]) || { tone: LEARN_TONE, icon: BookOpen };
  return { ...look, index };
}

export const hours = (minutes: number) => `${Math.round((minutes / 60) * 10) / 10} h`;
