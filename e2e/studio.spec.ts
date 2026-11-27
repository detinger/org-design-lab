import { expect, test } from '@playwright/test';

const SHOTS = process.env.STUDIO_SHOTS;

test('studio: template → edit a proposal → accountabilities → compare with a change plan', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto('/studio');
  await expect(page.getByRole('heading', { level: 1, name: 'Studio' })).toBeVisible();
  await page.getByRole('button', { name: /Functional IT department/ }).click();
  await expect(page).toHaveURL(/\/studio\/design-/);

  // Opens on the proposal, with the chart drawn and findings counted
  await expect(page.getByRole('tab', { name: 'Proposed' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.react-flow__node')).toHaveCount(12);
  await expect(page.getByRole('button', { name: /Insights \(\d+\)/ })).toBeVisible();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/studio-chart.png` });

  // A finding highlights its units
  await page.getByRole('button', { name: /Insights/ }).click();
  await page.getByRole('button', { name: /Work can queue 4 times in a row/ }).click();
  await expect(page.locator('.st-node.is-hi')).toHaveCount(5);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/studio-insight.png` });

  // Edit through the outline + inspector (the keyboard path)
  await page.getByRole('button', { name: 'Outline' }).click();
  await page.getByRole('button', { name: /^Development/ }).click();
  await page.getByLabel('Team type (optional)').selectOption('stream-aligned');
  await page.getByLabel('Name', { exact: true }).fill('Product Team');
  await page.getByLabel('Name', { exact: true }).press('Enter');
  await expect(page.getByRole('button', { name: /^Product Team/ })).toBeVisible();

  // Remove the wait for Testing and move Testing into Infrastructure
  await page.getByRole('button', { name: /Waits for Testing/ }).click();
  await page.getByRole('button', { name: 'Remove', exact: true }).click();
  await page.getByRole('button', { name: /^Testing/ }).click();
  await page.getByLabel('Reports to').selectOption({ label: 'Infrastructure & Operations' });

  // Undo and redo work on the last edit
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByLabel('Reports to')).toHaveValue('apps');
  await page.getByRole('button', { name: 'Redo' }).click();
  await expect(page.getByLabel('Reports to')).toHaveValue('infra');

  // Accountabilities: close a gap
  await page.getByRole('button', { name: 'Accountabilities' }).click();
  await expect(page.getByText('No owner').first()).toBeVisible();
  await page.getByLabel('Service Desk is accountable for User satisfaction with IT').check();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/studio-accountabilities.png` });

  // Compare: measures, findings and the change plan reflect exactly those edits
  await page.getByRole('button', { name: 'Compare' }).click();
  const plan = page.locator('.st-compare');
  await expect(plan).toContainText('“Product Team”: renamed from “Development”; type none → Stream-aligned.');
  await expect(plan).toContainText('“Testing” moves from Applications to Infrastructure & Operations.');
  await expect(plan).toContainText('“User satisfaction with IT”: nobody → Service Desk.');
  await expect(plan).toContainText('Product Team no longer waits for Testing.');
  await expect(page.getByRole('img', { name: /Structural measures, Current versus Proposed/ })).toBeVisible();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/studio-compare.png`, fullPage: true });
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Change plan/ }).click();
  expect((await download).suggestedFilename()).toBe('functional-it-department-change-plan.md');

  // Survives a reload (saved locally)
  await page.reload();
  await page.getByRole('button', { name: 'Compare' }).click();
  await expect(page.locator('.st-compare')).toContainText('Product Team no longer waits for Testing.');
  expect(errors).toEqual([]);
});

test('studio: drag a unit onto another to change its reporting line; drag between units to add a dependency', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/studio');
  await page.getByRole('button', { name: /Founder-led start-up/ }).click();
  const node = (name: string) => page.locator('.react-flow__node', { hasText: name });
  await expect(node('Customer Support')).toBeVisible();

  // Customer Support moves under the CTO by dropping it on the CTO card
  const from = await node('Customer Support').boundingBox();
  const to = await node('CTO (founder)').boundingBox();
  await page.mouse.move(from!.x + from!.width / 2, from!.y + from!.height / 2);
  await page.mouse.down();
  await page.mouse.move(to!.x + to!.width / 2, to!.y + to!.height / 2, { steps: 12 });
  await page.mouse.up();
  await node('Customer Support').click();
  await expect(page.getByLabel('Reports to')).toHaveValue('cto');

  // Dragging from the knob on Frontend to Customer Support records a wait
  await node('Frontend').hover();
  const knob = node('Frontend').locator('.st-knob');
  const kb = await knob.boundingBox();
  const target = await node('Customer Support').boundingBox();
  await page.mouse.move(kb!.x + kb!.width / 2, kb!.y + kb!.height / 2);
  await page.mouse.down();
  await page.mouse.move(target!.x + 20, target!.y + target!.height / 2, { steps: 12 });
  await page.mouse.up();
  await node('Frontend').click();
  await expect(page.getByRole('button', { name: /Waits for Customer Support/ })).toBeVisible();
});

test('studio: a case opens as today’s organisation with its waits', async ({ page }) => {
  await page.goto('/cases/campus-it');
  await page.getByRole('link', { name: 'Open this organisation in Studio' }).click();
  await expect(page).toHaveURL(/\/studio\/design-/);
  await expect(page.getByRole('link', { name: /Case: Campus IT Service Desk/ })).toBeVisible();
  await page.getByRole('button', { name: 'Outline' }).click();
  await expect(page.getByRole('button', { name: /^Tier 1 Service Desk.*waits for Tier 2 Application Support/ })).toBeVisible();
  // Opening the same case again reuses the design instead of making a copy
  const url = page.url();
  await page.goto('/studio?case=campus-it');
  await expect(page).toHaveURL(url);
});

test('a page whose code fails to load shows a reload message inside the app, not a blank screen', async ({ page }) => {
  await page.route(/StudioPage[^/]*\.(js|tsx)/, route => route.abort());
  await page.goto('/studio');
  await expect(page.getByRole('alert')).toContainText('This page could not be loaded');
  await expect(page.getByRole('button', { name: 'Reload' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
});
