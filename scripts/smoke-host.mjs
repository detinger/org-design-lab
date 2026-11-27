/* global console, fetch, process */
const baseUrl = process.env.BASE_URL?.replace(/\/$/, '');
if (!baseUrl) {
  console.error('Set BASE_URL to the deployed origin, for example https://example.netlify.app');
  process.exit(2);
}

const routes = [
  { path: '/health', content: /ok/i },
  { path: '/', content: /<div id="root"><\/div>/i },
  // Deep links into each section must fall back to the app shell (history routing), not 404.
  { path: '/learn/foundations', content: /<div id="root"><\/div>/i },
  { path: '/cases/e-commerce-platform', content: /<div id="root"><\/div>/i },
  { path: '/studio?case=campus-it', content: /<div id="root"><\/div>/i },
  { path: '/encyclopedia/team-topologies', content: /<div id="root"><\/div>/i },
  { path: '/viz/handoff-path', content: /<div id="root"><\/div>/i },
];

let failed = false;
for (const route of routes) {
  try {
    const response = await fetch(`${baseUrl}${route.path}`, { redirect: 'error' });
    const body = await response.text();
    const ok = response.ok && route.content.test(body);
    console.log(`${ok ? 'PASS' : 'FAIL'} ${response.status} ${route.path}`);
    failed ||= !ok;
  } catch (error) {
    console.error(`FAIL ${route.path}: ${error instanceof Error ? error.message : String(error)}`);
    failed = true;
  }
}

if (failed) process.exit(1);
