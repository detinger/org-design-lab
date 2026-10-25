import { expect, test, type Page } from '@playwright/test';

async function runAndRead(page: Page): Promise<string> {
  await page.getByRole('button', { name: 'Run experiment' }).click();
  const table = page.locator('table', { has: page.locator('caption', { hasText: 'Stage data' }) });
  await expect(table).toBeVisible();
  const tiles = await page.locator('[title^="Items leaving"], [title^="Arrival"], [title^="Nearest-rank"], [title^="Time-weighted"]').allInnerTexts();
  return tiles.join('|') + (await table.innerText());
}

test('org redesign experiment: same seed twice gives identical results, changes are explicit', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto('/simulation?lab=org');
  await expect(page.getByLabel('Seed', { exact: true })).toHaveValue('12345');

  const first = await runAndRead(page);
  await page.reload();
  const second = await runAndRead(page);
  expect(second).toBe(first);

  // The source of every difference is listed, and assumptions are visible
  await expect(page.getByRole('heading', { name: 'What changed' })).toBeVisible();
  await expect(page.getByText(/added stage Checkout & Payments/)).toBeAttached();
  await expect(page.getByText(/Total work per change is 38 hours in every design/).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('TOC lab: extra capacity at a non-bottleneck does not raise throughput', async ({ page }) => {
  await page.goto('/simulation?lab=toc');
  await page.getByLabel('Development capacity').fill('8');
  await page.getByRole('button', { name: 'Run experiment' }).click();
  await expect(page.getByText('stages[dev].capacity: 4 → 8')).toBeVisible();
  const throughputTile = page.locator('[title^="Items leaving"]');
  await expect(throughputTile.getByText('no meaningful change')).toBeVisible();
  await expect(page.getByRole('note').filter({ hasText: 'Binding constraint' })).toContainText('Baseline: Testing');
});

test('a run can be cancelled', async ({ page }) => {
  await page.goto('/simulation?lab=ai');
  await page.getByLabel('Repetitions').selectOption('20');
  await page.getByRole('button', { name: 'Run experiment' }).click();
  // Runs are fast, so the run may finish before Cancel can be clicked; either way the UI must
  // end in a consistent state: cancelled with no results, or finished with results.
  const cancelled = await page.getByRole('button', { name: 'Cancel' }).click({ timeout: 1000 }).then(() => true, () => false);
  if (cancelled) {
    await expect(page.getByText('Cancelled.', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'What changed' })).toHaveCount(0);
  } else {
    await expect(page.getByRole('heading', { name: 'What changed' })).toBeVisible();
  }
  await expect(page.getByRole('button', { name: 'Run experiment' })).toBeEnabled();
});
