import { expect, test } from '@playwright/test';
import { getLesson } from '../src/data/learning/paths';

/**
 * Phase 3 exit gate: start on the home dashboard, learn Weber/Conway/Team Topologies,
 * compare them, open a working diagram, finish a quiz and see accurate feedback.
 */
test('learner journey: home → articles → compare → diagram → quiz', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  // Encyclopedia search finds Weber
  await page.goto('/encyclopedia');
  await page.getByLabel('Search encyclopedia').fill('weber');
  await page.getByRole('link', { name: /Bureaucracy/i }).first().click();
  await expect(page).toHaveURL(/\/encyclopedia\/bureaucracy-weber$/);
  await expect(page.getByRole('heading', { name: 'When not to use' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Primary sources' })).toBeVisible();

  // Conway and Team Topologies articles render with a Try-it panel
  for (const id of ['conways-law', 'team-topologies']) {
    await page.goto(`/encyclopedia/${id}`);
    await expect(page.getByRole('heading', { name: 'Try it' })).toBeVisible();
  }

  // Compare desk opens pre-filled from the article
  await page.getByRole('link', { name: /Compare with related concepts/ }).click();
  await expect(page).toHaveURL(/tab=compare&ids=team-topologies/);
  await expect(page.getByRole('table')).toContainText('Team Topologies');

  // Working diagram: org chart opens in Studio with the sample organization
  await page.goto('/encyclopedia/bureaucracy-weber');
  await page.getByRole('link', { name: /Org chart of a functional IT department/ }).click();
  await expect(page).toHaveURL(/\/studio\/sample-functional-it-v1/);
  await expect(page.locator('canvas').first()).toBeVisible();

  // Quiz with accurate feedback (Conway / Team Topologies lesson)
  await page.goto('/encyclopedia/conways-law');
  await page.getByRole('link', { name: /Lesson & quiz/ }).first().click();
  const lessonId = page.url().split('/').pop()!;
  const quiz = getLesson(lessonId)?.quiz ?? [];
  expect(quiz.length).toBeGreaterThan(0);

  const [first, second] = quiz;
  // Answer the first question correctly, the second incorrectly
  await page.getByRole('button', { name: first!.options[first!.correctIndex]!, exact: true }).click();
  await page.getByRole('button', { name: 'Check answer' }).first().click();
  await expect(page.getByText('Correct', { exact: true })).toBeVisible();
  if (second) {
    const wrong = second.options.findIndex((_, i) => i !== second.correctIndex);
    await page.getByRole('button', { name: second.options[wrong]!, exact: true }).click();
    await page.getByRole('button', { name: 'Check answer' }).first().click();
    await expect(page.getByText('Incorrect', { exact: true })).toBeVisible();
  }

  expect(errors).toEqual([]);
});
