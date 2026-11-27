import React, { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, useLocation, useRouteError } from 'react-router-dom';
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

/**
 * Shown instead of React Router's developer screen when a page fails. The usual cause is a page's code that can no
 * longer be fetched (a new deploy, or a dev server whose dependency cache is out of date); reloading fixes it.
 */
function RouteError() {
  const error = useRouteError();
  const message = error instanceof Error ? error.message : String(error);
  const chunk = /dynamically imported module|Importing a module script failed|Failed to fetch/i.test(message);
  return (
    <div className="page" style={{ maxWidth: 640, paddingTop: 24 }}>
      <div className="callout warning" role="alert" style={{ flexDirection: 'column', gap: 8 }}>
        <strong>{chunk ? 'This page could not be loaded' : 'Something went wrong on this page'}</strong>
        <span>{chunk
          ? 'The app was probably updated while this tab was open. Reloading fetches the current version; your progress and designs are kept.'
          : 'Your progress and designs are stored separately and are not affected.'}</span>
        <div className="btn-row">
          <button type="button" className="btn primary small" onClick={() => window.location.reload()}>Reload</button>
          <a className="btn small" href="/">Home</a>
        </div>
        <details><summary>Technical detail</summary><code style={{ whiteSpace: 'pre-wrap' }}>{message}</code></details>
      </div>
    </div>
  );
}

/** Old `/explore?tab=x` links land on the matching Reference tab. */
function ExploreRedirect() {
  const { search } = useLocation();
  const tab = new URLSearchParams(search).get('tab');
  // Keep the raw query (commas in `ids` stay readable); drop tabs that no longer exist.
  const query = search.replace(/^\?/, '').split('&').filter(part => {
    if (!part.startsWith('tab=')) return true;
    return tab !== null && tab !== 'guide' && tab !== 'planner';
  }).join('&');
  return <Navigate to={`/encyclopedia${query ? `?${query}` : ''}`} replace />;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      // Pages render inside a pathless route so a failing page shows its error with the sidebar still usable.
      {
        errorElement: <RouteError />,
        children: [
          { index: true, element: lazyPage(() => import('@/features/home/HomePage')) },
          { path: 'learn', element: lazyPage(() => import('@/features/learning/LearnPage')) },
          { path: 'learn/:pathId', element: lazyPage(() => import('@/features/learning/PathPage')) },
          { path: 'learn/:pathId/:lessonId', element: lazyPage(() => import('@/features/learning/LessonPage')) },
          { path: 'encyclopedia', element: lazyPage(() => import('@/features/encyclopedia/EncyclopediaPage')) },
          { path: 'encyclopedia/:conceptId', element: lazyPage(() => import('@/features/encyclopedia/ConceptPage')) },
          { path: 'explore', element: <ExploreRedirect /> },
          // Removed sections: old links land somewhere useful instead of a 404.
          { path: 'studio', element: lazyPage(() => import('@/features/studio/StudioPage')) },
          { path: 'studio/:docId', element: lazyPage(() => import('@/features/studio/StudioPage')) },
          { path: 'work', element: <Navigate to="/studio" replace /> },
          { path: 'simulation', element: <Navigate to="/viz/bottleneck-explorer" replace /> },
          { path: 'challenges', element: lazyPage(() => import('@/features/challenges/ChallengesPage')) },
          { path: 'challenges/:challengeId', element: lazyPage(() => import('@/features/challenges/ChallengePage')) },
          { path: 'cases', element: lazyPage(() => import('@/features/cases/CasesPage')) },
          { path: 'cases/:caseId', element: lazyPage(() => import('@/features/cases/CasePage')) },
          { path: 'viz/:vizId', element: lazyPage(() => import('@/features/visualizations/VizPage')) },
          { path: 'settings', element: lazyPage(() => import('@/features/home/SettingsPage')) },
        ],
      },
    ],
  },
]);
