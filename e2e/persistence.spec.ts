import { expect, test } from '@playwright/test';

// Regression: an invalid IndexedDB keyPath once aborted the DB upgrade, so nothing was ever saved.
test('a loaded design survives a page reload', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto('/studio?sample=functional-it');
  await expect(page).toHaveURL(/\/studio\/sample-functional-it-v1/);
  const studioUrl = page.url();

  await page.reload();
  await expect(page).toHaveURL(studioUrl);
  await expect(page.locator('canvas').first()).toBeVisible();

  await page.goto('/work');
  await expect(page.getByRole('main')).not.toContainText('No documents');
  expect(errors).toEqual([]);
});
