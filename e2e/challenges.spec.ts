import { expect, test } from '@playwright/test';

test('inline challenge grades answers and keeps local attempt history', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));

  await page.goto('/challenges/c01-coordination-specialization');
  await page.getByLabel(/dispatcher must correctly classify/).check();
  await page.getByLabel(/crosses a team boundary/).check();
  await page.getByLabel(/environment favours specialisation/).check();
  await page.getByRole('button', { name: 'Check answers' }).click();

  await expect(page.getByText('100%', { exact: true }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Attempt history' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: '100%' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('listitem').filter({ hasText: '100%' })).toBeVisible();

  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Reset local progress' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page.getByText('No checked attempts saved yet.')).toBeVisible();
  expect(errors).toEqual([]);
});

test('culture and classical visualizations are interactive and route cleanly', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));

  await page.goto('/viz/schein-iceberg');
  await page.getByRole('button', { name: 'Artifacts' }).click();
  await expect(page.getByText('Examples in IT organisations:')).toBeVisible();

  await page.goto('/viz/cvf-quadrant');
  await page.getByRole('button', { name: /Clan/ }).click();
  await expect(page.getByText('High psychological safety', { exact: false })).toBeVisible();

  await page.goto('/viz/westrum-comparison');
  await page.getByRole('button', { name: 'Generative' }).click();
  await expect(page.getByRole('table')).toContainText('Information is actively sought');

  await page.goto('/viz/span-of-control');
  await page.getByLabel(/Span of control/).fill('10');
  await expect(page.getByText('100', { exact: true })).toBeVisible();

  await page.goto('/viz/org-structure-gallery');
  await page.getByRole('button', { name: 'Matrix' }).click();
  await expect(page.getByText(/two-boss/)).toBeVisible();

  expect(errors).toEqual([]);
});

test('challenge and visualization pages fit a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of [
    '/challenges/c02-fayol-hierarchy',
    '/viz/schein-iceberg',
    '/viz/cvf-quadrant',
    '/viz/westrum-comparison',
    '/viz/span-of-control',
    '/viz/org-structure-gallery',
  ]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const sizes = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(sizes.content, `${path} should not overflow horizontally`).toBeLessThanOrEqual(sizes.viewport + 1);
  }
});
