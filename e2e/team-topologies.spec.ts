import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

/**
 * Phase 4 exit gate: real edits flow between reporting, Team Topologies and architecture views;
 * challenge feedback is derived from model state; exported JSON preserves relations, team types
 * and service ownership.
 */

async function switchView(page: Page, name: 'Org chart' | 'Team Topologies' | 'Architecture') {
  await page.getByRole('group', { name: 'Studio view' }).getByRole('button', { name }).click();
}

const tableRow = (page: Page, caption: RegExp, text: string) =>
  page.locator('table', { has: page.locator('caption', { hasText: caption }) }).getByRole('row', { name: new RegExp(text) });

test('checkout redesign: edits flow across views, grading reads the model, export keeps semantics', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto('/challenges/tt-checkout-redesign');
  await page.getByRole('button', { name: 'Start in Studio' }).click();
  await expect(page).toHaveURL(/\/studio\/attempt-tt-checkout-redesign\?.*challenge=tt-checkout-redesign/);

  // Baseline grade comes from the initial component-team model
  await page.getByRole('button', { name: 'Check design' }).first().click();
  const inspector = page.getByRole('complementary');
  await expect(inspector.getByText('35%')).toBeVisible();
  await expect(inspector.getByText(/"Saved checkout address" involves 8 team\(s\)/)).toBeVisible();

  // Edit 1 (Team Topologies view): create a stream-aligned team that reports to Engineering
  await switchView(page, 'Team Topologies');
  await page.getByRole('button', { name: 'Add Unit' }).click();
  const unitDialog = page.getByRole('dialog');
  await unitDialog.getByLabel('Name').fill('Checkout Stream');
  await unitDialog.getByLabel(/Reports to/).selectOption({ label: 'Engineering' });
  await unitDialog.getByLabel('Team Topologies type').selectOption('stream-aligned');
  await unitDialog.getByRole('button', { name: 'Add Unit' }).click();

  // Edit 2: give it ownership of Checkout Web (shared with Web Frontend for now)
  await page.getByRole('button', { name: 'Add Relation' }).click();
  const relDialog = page.getByRole('dialog');
  await relDialog.getByLabel('Relation type').selectOption('owns');
  await relDialog.getByLabel('From (source)').selectOption({ label: 'Checkout Stream' });
  await relDialog.getByLabel('To (target)').selectOption({ label: 'Checkout Web' });
  await relDialog.getByRole('button', { name: 'Add Relation' }).click();

  // The same edits are visible in every view (checked through the accessible table)
  await page.getByRole('button', { name: 'Table' }).click();
  await expect(tableRow(page, /Elements/, 'Checkout Stream.*stream-aligned')).toBeVisible();
  await switchView(page, 'Org chart');
  await expect(tableRow(page, /Connections/, 'Engineering.*Checkout Stream')).toBeVisible();
  await switchView(page, 'Architecture');
  await expect(tableRow(page, /Elements/, 'Checkout Web.*shared')).toBeVisible();

  // Grading reflects the edit: Checkout Web is now shared, and a re-check is offered
  await page.getByRole('tab', { name: 'Challenge' }).click();
  await expect(inspector.getByText('The model has changed since the last check.')).toBeVisible();

  // Export JSON and verify semantics survive
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'JSON' }).click(),
  ]);
  const exported = JSON.parse(await readFile((await download.path())!, 'utf8'));
  const team = exported.units.find((u: { name: string }) => u.name === 'Checkout Stream');
  expect(team.teamTopologies.type).toBe('stream-aligned');
  expect(exported.relations).toContainEqual(expect.objectContaining({ kind: 'owns', sourceId: team.id, targetId: 's-checkout-web' }));
  expect(exported.relations).toContainEqual(expect.objectContaining({ kind: 'reports-to', sourceId: team.id, targetId: 'ec-eng' }));
  expect(exported.relations).toContainEqual(expect.objectContaining({ kind: 'collaborates-with', sourceId: 't-web', targetId: 't-api' }));

  expect(errors).toEqual([]);
});

test('reference redesign scores 100% when checked in Studio', async ({ page }) => {
  await page.goto('/studio?sample=ecommerce-target&challenge=tt-checkout-redesign&view=architecture');
  await expect(page).toHaveURL(/attempt-tt-checkout-redesign/);
  await page.getByRole('button', { name: 'Check design' }).first().click();
  await expect(page.getByRole('complementary').getByText('100%', { exact: true })).toBeVisible();
});

test('C07 diagnosis is graded against the model', async ({ page }) => {
  await page.goto('/challenges/c07-conway-mismatch');
  await page.getByLabel(/Payment Adapter → Card Tokenization/).check();
  await page.getByLabel(/Checkout Web → Checkout API/).check();
  await page.getByRole('button', { name: 'Check diagnosis' }).click();
  await expect(page.getByText('70%')).toBeVisible();
  await expect(page.getByText(/Checkout Web → Checkout API is backed by collaboration/)).toBeVisible();

  await page.getByLabel(/Checkout Web → Checkout API/).uncheck();
  await page.getByRole('button', { name: 'Check diagnosis' }).click();
  await expect(page.getByText('100%')).toBeVisible();
});
