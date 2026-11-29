# Release checklist

Run before tagging and deploying a release. Both Netlify and Railway must pass.

## Automated gates

```bash
npm run check        # typecheck · lint · unit tests · content/scenario validation · audits · build
npm run test:e2e     # Playwright on Chromium (axe, mobile, all core routes)
npm audit --audit-level=high
BASE_URL=https://your-host npm run smoke:host
```

## Manual checks (both hosts)

1. `GET /health` → HTTP 200, body `ok`
2. Open `/cases/e-commerce-platform` directly and hard-refresh — page loads without 404
3. Open `/learn/foundations/why-organisations-exist` directly and hard-refresh
4. Open `/encyclopedia/conways-law` and hard-refresh; switch to Timeline tab
5. Open `/studio`, create a unit, wait for **Saved**, hard-refresh — unit persists
6. Complete one quiz question; mark a lesson complete; hard-refresh — progress persists
7. Open `/settings`, confirm theme toggle and "Delete all local data" work
8. No browser console errors, failed chunk loads, or CSP violations

## Record

| Target | URL | Revision | `/health` | Deep routes | Manual journey |
|---|---|---|---|---|---|
| Netlify | | | | | |
| Railway | | | | | |

Fill in before tagging. Do not tag until both rows are complete.
