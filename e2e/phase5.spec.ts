import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

async function switchView(page: Page, name: 'Team Topologies' | 'Org Topologies' | 'MADE' | 'unFIX' | 'LeSS' | 'Compare') {
  await page.getByRole('group', { name: 'Studio view' }).getByRole('button', { name, exact: true }).click();
}

test('46-unit Phase 5 case stays coherent across all framework views and export', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/studio?sample=phase5-nimbus&view=org-topologies');

  await expect(page.getByRole('heading', { name: 'Org Topologies map' })).toBeVisible();
  await expect(page.getByText('TASKS-1', { exact: true })).toBeVisible();
  await expect(page.getByText('WHOLE-4', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '2×2' }).click();
  await expect(page.getByRole('table', { name: '2x2 Org Topologies current map' })).toBeVisible();

  await switchView(page, 'Compare');
  const activation = page.getByRole('row', { name: /Activation Crew/ });
  await expect(activation).toContainText('TASKS-2');
  await expect(activation).toContainText('value-stream');
  await expect(activation).toContainText('feature');

  await switchView(page, 'unFIX');
  await page.getByRole('button', { name: 'Table' }).click();
  await expect(page.getByRole('row', { name: /Access Crew.*governance.*Customer Experience Base.*unfix-governance/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /Customer Journey Forum.*customer-journey.*Customer Experience Base/ })).toBeVisible();

  await switchView(page, 'LeSS');
  await expect(page.getByRole('heading', { name: 'LeSS product view' })).toBeVisible();
  await expect(page.getByText('backlog-cloud', { exact: true })).toBeVisible();
  await expect(page.getByText('9', { exact: true })).toBeVisible();

  await switchView(page, 'unFIX');
  await page.getByRole('button', { name: 'Add Unit' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Name').fill('Retention Crew');
  await dialog.getByLabel('Kind').selectOption('crew');
  await dialog.getByLabel(/Reports to/).selectOption('base-experience');
  await dialog.getByLabel('Team Topologies type').selectOption('stream-aligned');
  const ot = dialog.getByRole('group', { name: 'Org Topologies' });
  await ot.getByLabel('Map this unit (leave off when evidence is insufficient)').check();
  await ot.getByLabel('Skills mandate').selectOption('3');
  await ot.getByLabel('Work mandate').selectOption('3');
  await ot.getByLabel('Mapping rationale').fill('Cross-functional ownership of a partial retention solution.');
  await ot.getByLabel('Evidence (one observation per line)').fill('Retention pilot charter');
  const unfix = dialog.getByRole('group', { name: 'unFIX' });
  await unfix.getByLabel('Crew type').selectOption('value-stream');
  await unfix.getByLabel(/Base/).selectOption('base-experience');
  await dialog.getByRole('button', { name: 'Add Unit' }).click();

  await expect(page.getByRole('row', { name: /Retention Crew.*value-stream.*Customer Experience Base/ })).toBeVisible();
  await page.getByRole('button', { name: 'Table' }).click();
  await switchView(page, 'Org Topologies');
  await expect(page.getByRole('button', { name: /Retention Crew/ })).toBeVisible();
  await switchView(page, 'Team Topologies');
  await page.getByRole('button', { name: 'Table' }).click();
  await expect(page.getByRole('row', { name: /Retention Crew.*stream-aligned/ })).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'JSON' }).click(),
  ]);
  const exported = JSON.parse(await readFile((await download.path())!, 'utf8'));
  const newCrew = exported.units.find((item: { name: string }) => item.name === 'Retention Crew');
  expect(newCrew.orgTopologies).toEqual(expect.objectContaining({ skillsMandate: 3, workMandate: 3 }));
  expect(newCrew.unfix).toEqual(expect.objectContaining({ crewType: 'value-stream', baseId: 'base-experience' }));
  expect(exported.products).toContainEqual(expect.objectContaining({ id: 'product-cloud', backlogId: 'backlog-cloud' }));
  expect(errors).toEqual([]);
});

test('Phase 5 reference challenges score 100 in Studio', async ({ page }) => {
  for (const [challenge, sample, view] of [
    ['c14-unfix-composition', 'c14-reference', 'unfix'],
    ['c15-org-topologies-map', 'c15-reference', 'org-topologies'],
    ['c16-made-experiments', 'c16-reference', 'made'],
    ['c17-less-feature-teams', 'c17-reference', 'less'],
  ] as const) {
    await page.goto(`/studio?sample=${sample}&challenge=${challenge}&view=${view}`);
    await page.getByRole('button', { name: 'Check design' }).first().click();
    await expect(page.getByRole('complementary').getByText('100%', { exact: true })).toBeVisible();
  }
});
