import { expect, test, type Page } from '@playwright/test';

const SHOTS = process.env.STUDIO_SHOTS;

/** Drag a palette chip onto the canvas (native HTML5 drag-and-drop), the only way to add a node. */
async function dragPrimitive(page: Page, chipName: string) {
  const dt = await page.evaluateHandle(() => new DataTransfer());
  await page.getByRole('button', { name: chipName, exact: true }).first().dispatchEvent('dragstart', { dataTransfer: dt });
  const canvas = page.locator('.st-canvas');
  const box = (await canvas.boundingBox())!;
  const at = { clientX: box.x + box.width / 2, clientY: box.y + box.height / 2 };
  await canvas.dispatchEvent('dragover', { dataTransfer: dt, ...at });
  await canvas.dispatchEvent('drop', { dataTransfer: dt, ...at });
}

test('studio: start an archetype, add a primitive from the palette, edit and delete it', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto('/studio');
  await expect(page.getByRole('heading', { level: 1, name: 'Studio' })).toBeVisible();

  // Open the Team Topologies worked example
  await page.getByRole('button', { name: /Team Topologies/ }).first().click();
  await expect(page).toHaveURL(/\/studio\/design-/);
  await expect(page.locator('.og-node')).toHaveCount(6);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/studio-canvas.png` });

  // It opens through the Team Topologies lens: only that family's primitives show
  await expect(page.locator('.og-pal-group')).toHaveCount(1);
  await expect(page.locator('.og-lens select')).toHaveValue('topologies');
  // Switch to the All lens to reach every family's primitives
  await page.locator('.og-lens select').selectOption('all');
  await expect(page.locator('.og-pal-group')).toHaveCount(4);
  await expect(page.locator('.og-chip')).toHaveCount(28);

  // Clicking a chip describes it — it does NOT add a node
  await page.getByRole('button', { name: 'Capability Crew', exact: true }).first().click();
  await expect(page.locator('.og-describe')).toContainText('Capability Crew');
  await expect(page.locator('.og-node')).toHaveCount(6);

  // Dragging a chip onto the canvas adds it; the inspector opens on it
  await dragPrimitive(page, 'Capability Crew');
  await expect(page.locator('.og-node')).toHaveCount(7);
  await expect(page.getByRole('complementary', { name: 'Inspector' })).toBeVisible();

  // Name it through the inspector
  await page.getByLabel('Name', { exact: true }).fill('Insights crew');
  await expect(page.getByText('Insights crew').first()).toBeVisible();

  // Delete it; back to six nodes
  await page.getByRole('button', { name: /Delete node/ }).click();
  await expect(page.locator('.og-node')).toHaveCount(6);

  expect(errors).toEqual([]);
});

test('studio: undo and redo, and the design survives a reload', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/studio');
  await page.getByRole('button', { name: /Functional/ }).first().click();
  await expect(page).toHaveURL(/\/studio\/design-/);
  const before = await page.locator('.og-node').count();

  await dragPrimitive(page, 'Person');
  await expect(page.locator('.og-node')).toHaveCount(before + 1);

  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.locator('.og-node')).toHaveCount(before);
  await page.getByRole('button', { name: 'Redo' }).click();
  await expect(page.locator('.og-node')).toHaveCount(before + 1);

  // Saved locally: the extra node is still there after a reload
  await page.reload();
  await expect(page.locator('.og-node')).toHaveCount(before + 1);
});

test('studio: a case opens as a seeded design, reused on a second visit', async ({ page }) => {
  await page.goto('/cases/campus-it');
  await page.getByRole('link', { name: 'Open this organisation in Studio' }).click();
  await expect(page).toHaveURL(/\/studio\/design-/);
  await expect(page.locator('.og-node').first()).toBeVisible();
  const url = page.url();

  // Opening the same case again reuses the design instead of making a copy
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
