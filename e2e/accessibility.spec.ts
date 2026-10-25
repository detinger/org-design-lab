import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const coreRoutes = [
  '/',
  '/learn',
  '/encyclopedia',
  '/explore?tab=compare',
  '/cases/e-commerce-platform',
  '/studio?sample=ecommerce-initial&view=team-topologies',
  '/simulation?lab=toc',
  '/challenges/c01-coordination-specialization',
  '/work',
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

  await page.goto('/explore?tab=timeline');
  const timeline = page.getByRole('tab', { name: 'Timeline' });
  await timeline.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Concept Graph' })).toBeFocused();
  await expect(page.getByRole('tab', { name: 'Concept Graph' })).toHaveAttribute('aria-selected', 'true');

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

test('simulation charts expose text alternatives and exact data tables', async ({ page }) => {
  await page.goto('/simulation?lab=toc');
  await page.getByRole('button', { name: 'Run experiment' }).click();
  await expect(page.getByRole('img', { name: /Utilization by stage chart/ })).toBeVisible();
  await expect(page.getByRole('img', { name: /Average queue by stage chart/ })).toBeVisible();
  await expect(page.locator('table', { has: page.locator('caption', { hasText: 'Stage data' }) })).toBeVisible();
});
