import React, { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from './AppShell';

function Loading() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--text-muted)', fontSize: 14 }}>
      Loading…
    </div>
  );
}

function lazyPage(factory: () => Promise<{ default: React.ComponentType }>) {
  const Component = lazy(factory);
  return (
    <Suspense fallback={<Loading />}>
      <Component />
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: lazyPage(() => import('@/features/home/HomePage')) },
      { path: 'learn', element: lazyPage(() => import('@/features/learning/LearnPage')) },
      { path: 'learn/:pathId', element: lazyPage(() => import('@/features/learning/PathPage')) },
      { path: 'learn/:pathId/:lessonId', element: lazyPage(() => import('@/features/learning/LessonPage')) },
      { path: 'encyclopedia', element: lazyPage(() => import('@/features/encyclopedia/EncyclopediaPage')) },
      { path: 'encyclopedia/:conceptId', element: lazyPage(() => import('@/features/encyclopedia/ConceptPage')) },
      { path: 'explore', element: lazyPage(() => import('@/features/compare/ExplorePage')) },
      { path: 'studio', element: lazyPage(() => import('@/features/studio/StudioPage')) },
      { path: 'studio/:docId', element: lazyPage(() => import('@/features/studio/StudioPage')) },
      { path: 'simulation', element: lazyPage(() => import('@/features/simulations/SimulationPage')) },
      { path: 'challenges', element: lazyPage(() => import('@/features/challenges/ChallengesPage')) },
      { path: 'challenges/:challengeId', element: lazyPage(() => import('@/features/challenges/ChallengePage')) },
      { path: 'cases', element: lazyPage(() => import('@/features/cases/CasesPage')) },
      { path: 'cases/:caseId', element: lazyPage(() => import('@/features/cases/CasePage')) },
      { path: 'viz/:vizId', element: lazyPage(() => import('@/features/visualizations/VizPage')) },
      { path: 'work', element: lazyPage(() => import('@/features/work/WorkPage')) },
      { path: 'settings', element: lazyPage(() => import('@/features/home/SettingsPage')) },
    ],
  },
]);
