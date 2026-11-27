import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const coreRoutes = [
  '/',
  '/learn',
  '/encyclopedia',
  '/encyclopedia?tab=compare',
  '/cases/e-commerce-platform',
  '/learn/foundations',
  '/viz/bottleneck-explorer',
  '/challenges/c01-coordination-specialization',
  '/challenges',
];

test('core routes have no serious or critical automated accessibility violations in both themes', async ({ page }) => {
  for (const theme of ['light', 'dark'] as const) {
    await page.addInitScript(value => localStorage.setItem('org-design-lab:theme', value), theme);
    for (const route of coreRoutes) {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      const severe = results.violations.filter(result => result.impact === 'serious' || result.impact === 'critical');
      expect(severe, `${theme} ${route}: ${severe.map(item => `${item.id} (${item.nodes.length})`).join(', ')}`).toEqual([]);
    }
  }
});

test('keyboard navigation exposes skip link, tabs, and dismissible mobile navigation', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();

  await page.goto('/encyclopedia?tab=timeline');
  const timeline = page.getByRole('tab', { name: 'Timeline' });
  await timeline.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Concept graph' })).toBeFocused();
  await expect(page.getByRole('tab', { name: 'Concept graph' })).toHaveAttribute('aria-selected', 'true');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Open navigation menu' });
  await menu.click();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeFocused();
});

test('core routes fit a 390px viewport without page-level horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of coreRoutes) {
    await page.goto(route);
    await expect(page.locator('main')).toBeVisible();
    const size = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(size.content, route).toBeLessThanOrEqual(size.viewport + 1);
  }
});
