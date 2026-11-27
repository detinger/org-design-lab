import { expect, test } from '@playwright/test';

test('cases are read-and-decide studies with local progress, export and reset', async ({ page }) => {
  await page.goto('/cases');
  await expect(page.getByText('Six fictional IT organisations')).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveCount(6);
  await page.getByRole('main').getByRole('link', { name: /Campus IT Service Desk/ }).click();
  await expect(page).toHaveURL(/\/cases\/campus-it/);
  await expect(page.getByRole('heading', { level: 1, name: /password reset/ })).toBeVisible();

  // The brief shows the current organisation as a readable table
  const steps = page.getByRole('navigation', { name: 'Case steps' });
  await expect(steps.getByRole('button', { name: /Brief/ })).toHaveAttribute('aria-current', 'step');
  await expect(page.getByRole('heading', { name: 'Strategic intent' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Current organisation' })).toBeVisible();
  await expect(page.getByRole('table', { name: 'Current organisation' }).getByRole('rowheader', { name: 'Identity & Access' })).toBeVisible();

  // First decision: choose, check, see verdicts on every option, move on
  await page.getByRole('button', { name: /Start the first decision/ }).click();
  await expect(page).toHaveURL(/step=diagnose/);
  await page.getByRole('radio', { name: /permission hand-off/ }).click();
  await page.getByRole('button', { name: 'Check my choice' }).click();
  await expect(page.getByText('Strong', { exact: true })).toBeVisible();
  await expect(page.getByText('Weak', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /^Next/ }).click();
  await expect(page.getByText('1 of 4 done')).toBeVisible();

  // Progress survives a reload
  await page.reload();
  await expect(page.getByText('1 of 4 done')).toBeVisible();

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Export .md/ }).click();
  await expect((await download).suggestedFilename()).toBe('campus-it-case.md');

  // Reset uses an in-app dialog, not window.confirm
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page.getByText('0 of 4 done')).toBeVisible();
});

test('Reference tabs: core concepts, concept graph, and search-driven compare', async ({ page }) => {
  await page.goto('/encyclopedia');
  await expect(page.getByRole('heading', { name: 'Core concepts' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Team Topologies/ }).first()).toBeVisible();

  await page.getByRole('tab', { name: 'Concept graph' }).click();
  await expect(page.getByRole('img', { name: /Concept graph with \d+ concepts/ })).toBeVisible();

  await page.getByRole('tab', { name: 'Compare' }).click();
  const add = page.getByLabel('Add a concept to compare');
  await add.fill('COBIT');
  await page.getByRole('option').filter({ hasText: 'COBIT 2019' }).getByRole('button').click();
  await add.fill('38500');
  await page.getByRole('option').filter({ hasText: 'ISO/IEC 38500' }).getByRole('button').click();
  await expect(page.getByRole('rowheader', { name: 'When not to use' })).toBeVisible();
  await page.getByRole('button', { name: 'Remove COBIT 2019 from comparison' }).click();
  await expect(page.getByText('Add at least 2 concepts')).toBeVisible();

  // Old Explore deep links land on the matching Reference tab
  await page.goto('/explore?tab=compare&ids=cobit,iso-38500');
  await expect(page).toHaveURL(/\/encyclopedia\?tab=compare&ids=cobit,iso-38500/);
});

test('four learning paths with progress and reviewed encyclopedia threshold are visible', async ({ page }) => {
  await page.goto('/learn');
  const main = page.getByRole('main');
  await expect(main.locator('a[href^="/learn/"]')).toHaveCount(4);
  await expect(main.getByRole('progressbar')).toHaveCount(4);
  await main.getByRole('link', { name: /Systems, Culture and Change/ }).click();
  await expect(page.getByRole('link', { name: /^Start: / })).toBeVisible();
  await page.getByRole('link', { name: /^Start: / }).click();
  await page.getByRole('button', { name: 'Mark lesson complete' }).click();
  await expect(page.getByRole('button', { name: 'Lesson complete' })).toBeDisabled();
  await page.goto('/learn/systems-culture-change');
  await expect(main.getByText('1 of 4 complete')).toBeVisible();
  await page.goto('/encyclopedia');
  await expect(page.getByText(/Theories, frameworks and models behind the cases/)).toBeVisible();
  await page.getByLabel('Search encyclopedia').fill('ITIL');
  await page.getByRole('link', { name: /ITIL/ }).click();
  await expect(page.getByText(/^Version: Version 5/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'When not to use' })).toBeVisible();
});
