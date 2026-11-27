import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

/**
 * Learner progress, stored locally (localStorage) and shown on Home, path pages and case pages.
 * It is deliberately small: completion marks and a "continue where you left off" pointer.
 */

export interface LessonProgress {
  completedAt: string;
  quizScore?: number;
  quizTotal?: number;
}

export interface LastVisited {
  kind: 'lesson' | 'case' | 'challenge';
  title: string;
  to: string;
  at: string;
}

interface ProgressState {
  lessons: Record<string, LessonProgress>;
  /** caseId → stepId → completedAt */
  caseSteps: Record<string, Record<string, string>>;
  lastVisited?: LastVisited;

  completeLesson: (lessonId: string, quiz?: { score: number; total: number }) => void;
  completeCaseStep: (caseId: string, stepId: string) => void;
  resetCase: (caseId: string) => void;
  touch: (visit: Omit<LastVisited, 'at'>) => void;
  resetAll: () => void;
}

export const useProgress = create<ProgressState>()(
  persist(
    set => ({
      lessons: {},
      caseSteps: {},
      lastVisited: undefined,

      completeLesson(lessonId, quiz) {
        set(state => ({
          lessons: {
            ...state.lessons,
            [lessonId]: {
              completedAt: state.lessons[lessonId]?.completedAt ?? new Date().toISOString(),
              ...(quiz ? { quizScore: quiz.score, quizTotal: quiz.total } : {}),
            },
          },
        }));
      },

      completeCaseStep(caseId, stepId) {
        set(state => ({
          caseSteps: {
            ...state.caseSteps,
            [caseId]: { ...state.caseSteps[caseId], [stepId]: state.caseSteps[caseId]?.[stepId] ?? new Date().toISOString() },
          },
        }));
      },

      resetCase(caseId) {
        set(state => {
          const next = { ...state.caseSteps };
          delete next[caseId];
          return { caseSteps: next };
        });
      },

      touch(visit) {
        set({ lastVisited: { ...visit, at: new Date().toISOString() } });
      },

      resetAll() {
        set({ lessons: {}, caseSteps: {}, lastVisited: undefined });
      },
    }),
    {
      name: 'org-design-lab:progress',
      storage: createJSONStorage(() => {
        try { return localStorage; } catch { return { getItem: () => null, setItem: () => {}, removeItem: () => {} }; }
      }),
    },
  ),
);

/** Fraction of `lessonIds` marked complete, 0–1. */
export function pathCompletion(lessons: Record<string, LessonProgress>, lessonIds: string[]): number {
  if (lessonIds.length === 0) return 0;
  return lessonIds.filter(id => lessons[id]).length / lessonIds.length;
}

/** Fraction of `stepIds` marked complete, 0–1. */
export function caseCompletion(caseSteps: Record<string, Record<string, string>>, caseId: string, stepIds: string[]): number {
  if (stepIds.length === 0) return 0;
  const done = caseSteps[caseId] ?? {};
  return stepIds.filter(id => done[id]).length / stepIds.length;
}
