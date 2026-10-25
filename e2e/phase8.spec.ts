import { expect, test } from '@playwright/test';

test('Phase 8 case library supports guided study, A/B evidence, and export', async ({ page }) => {
  await page.goto('/cases');
  await expect(page.getByText('13 fictional IT organizations')).toBeVisible();
  await expect(page.getByText('guided + unguided')).toHaveCount(5);
  await page.getByRole('link', { name: /Campus IT Service Desk/ }).click();
  await expect(page.getByRole('button', { name: 'Guided', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: 'Observed symptoms' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Current vs. reference snapshot' })).toBeVisible();
  await page.getByRole('button', { name: 'Unguided', exact: true }).click();
  await expect(page.getByText('Symptoms and diagnostic hints are intentionally hidden')).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Export .md/ }).click();
  await expect((await download).suggestedFilename()).toContain('campus-it-unguided');
});

test('Phase 8 synthesis tools are navigable and transparent', async ({ page }) => {
  await page.goto('/explore?tab=graph');
  await expect(page.getByRole('img', { name: /Concept graph with 82 concepts/ })).toBeVisible();
  await page.getByRole('tab', { name: 'Compare Frameworks' }).click();
  await page.getByRole('button', { name: 'COBIT 2019', exact: true }).click();
  await page.getByRole('button', { name: 'ISO/IEC 38500 Governance of IT', exact: true }).click();
  await expect(page.getByRole('rowheader', { name: 'When not to use' })).toBeVisible();
  await page.getByRole('tab', { name: 'Selection Guide' }).click();
  await page.getByLabel('Primary problem').selectOption('governance');
  await page.getByLabel('Scope').selectOption('enterprise');
  await page.getByLabel('Regulated or safety-critical').check();
  await expect(page.getByRole('link', { name: 'COBIT 2019' })).toBeVisible();
  await page.getByRole('tab', { name: 'Change Planner' }).click();
  await expect(page.getByText('No AI inference used.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Export Markdown' })).toBeVisible();
});

test('six learning paths and reviewed encyclopedia threshold are visible', async ({ page }) => {
  await page.goto('/learn');
  await expect(page.locator('a[href^="/learn/"]')).toHaveCount(6);
  await page.goto('/encyclopedia');
  await expect(page.getByText(/82 articles · 76 reviewed/)).toBeVisible();
  await page.getByLabel('Search encyclopedia').fill('ITIL');
  await page.getByRole('link', { name: /ITIL/ }).click();
  await expect(page.getByText(/^Version: Version 5/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'When not to use' })).toBeVisible();
});
