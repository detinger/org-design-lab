import { expect, test } from '@playwright/test';
import { CASE_BY_ID, caseStepIds } from '../src/data/cases';

/**
 * The hero loop: Home → e-commerce case → brief → decisions with reasoned feedback →
 * debrief → completion recorded and "continue" offered on Home.
 */
test('hero loop: home → case brief → decide → debrief → progress on home', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  const hero = CASE_BY_ID.get('ecommerce-platform')!;
  const total = caseStepIds(hero).length;
  const first = hero.decisions[0]!;
  const strong = first.options.find(o => o.verdict === 'strong')!;

  await page.goto('/');
  await page.getByRole('link', { name: /Why does every checkout change take two weeks\?/ }).first().click();
  await expect(page).toHaveURL(/\/cases\/ecommerce-platform/);
  await expect(page.getByRole('heading', { name: 'Current organisation' })).toBeVisible();

  await page.getByRole('button', { name: /Start the first decision/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: first.question })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Check my choice' })).toBeDisabled();
  await page.getByRole('radio', { name: strong.label }).click();
  await page.getByRole('button', { name: 'Check my choice' }).click();
  await expect(page.getByRole('radio', { name: new RegExp(`Strong.*${strong.label.slice(0, 30).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) })).toBeVisible();
  await expect(page.getByText(strong.feedback)).toBeVisible();
  await expect(page.getByText(first.takeaway)).toBeVisible();
  await page.getByRole('button', { name: /^Next/ }).click();
  await expect(page.getByText(`1 of ${total} done`)).toBeVisible();

  await page.reload();
  await expect(page.getByText(`1 of ${total} done`)).toBeVisible();

  await page.getByRole('navigation', { name: 'Case steps' }).getByRole('button', { name: /Debrief/ }).click();
  await expect(page.getByRole('heading', { name: 'What this analysis cannot tell you' })).toBeVisible();
  await page.getByRole('button', { name: 'Mark case complete' }).click();
  await expect(page.getByText('Case complete')).toBeVisible();
  await expect(page.getByText(`2 of ${total} done`)).toBeVisible();

  await page.goto('/');
  await expect(page.getByRole('link', { name: /^Continue: E-commerce Checkout/ })).toBeVisible();
  expect(errors).toEqual([]);
});
