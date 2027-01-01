import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { workflows } from '../../src/content/workflows';
test('library department hubs and filters expose relevant workflows', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Workflows', exact: true }).click();
  await expect(page.locator('.workflow-card')).toHaveCount(10);
  await page.getByLabel('Department hub', { exact: true }).selectOption('Finance');
  await expect(page.locator('.department-hub')).toContainText('Finance');
  await expect(page.locator('.workflow-card')).toHaveCount(2);
  await page.getByLabel('Google tool', { exact: true }).selectOption('Slides');
  await expect(page.locator('.workflow-card')).toHaveCount(1);
  await page.getByLabel('Search workflows').fill('qzxnothing');
  await expect(page.getByRole('heading', { name: 'No matching workflows' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear workflow filters' }).click();
  await expect(page.locator('.workflow-card')).toHaveCount(10);
});
test('every complete workflow has usable steps, quick path and separated practice answers', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const w of workflows) {
    await page.goto('/?view=workflows&workflow=' + w.id);
    await expect(page.getByRole('heading', { name: w.title, exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /Copy step [123] prompt/ })).toHaveCount(3);
    await expect(page.getByText(w.answer, { exact: true })).not.toBeVisible();
    await page.getByText('Try a fictional example', { exact: true }).click();
    await page.getByText('Reveal the worked explanation', { exact: true }).click();
    await expect(page.getByText(w.answer, { exact: true })).toBeVisible();
  }
  await page.getByRole('button', { name: 'Quick', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Copy quick prompt', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Complete', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await page.getByRole('button', { name: 'Continue where I stopped', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: workflows[workflows.length - 1].title, exact: true }),
  ).toBeVisible();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download workflow guide' }).click();
  const file = await pending;
  expect(readFileSync((await file.path())!, 'utf8')).toContain('FICTIONAL PRACTICE INPUTS');
  expect(errors).toEqual([]);
});
test('workspace pins, collections and history persist and survive backup restore', async ({ page }) => {
  await page.goto('/?view=workflows&workflow=invoice-review');
  await page.getByRole('button', { name: 'Pin workflow', exact: true }).click();
  await page.getByRole('button', { name: 'Mark workflow as used', exact: true }).click();
  await page.getByRole('button', { name: 'My Workspace', exact: true }).click();
  await page.getByLabel('Collection name', { exact: true }).fill('Month-end');
  await page.getByRole('button', { name: 'Create collection', exact: true }).click();
  await page.getByLabel('Add to Month-end', { exact: true }).selectOption('workflow:invoice-review');
  await page.getByRole('button', { name: 'Add item', exact: true }).click();
  await page.reload();
  await expect(page.locator('.collection-card')).toContainText('Invoice exception review');
  await page.getByLabel('Collection name', { exact: true }).fill('Month-end');
  await page.getByRole('button', { name: 'Create collection', exact: true }).click();
  await expect(page.locator('.workspace-error')).toContainText('duplicate');
  await expect(page.locator('.collection-card')).toHaveCount(1);
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export toolkit backup' }).click();
  const file = await pending;
  const backup = readFileSync((await file.path())!);
  expect(JSON.parse(backup.toString()).version).toBe(5);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator('.collection-card')).toHaveCount(0);
  await page
    .getByLabel('Choose toolkit backup')
    .setInputFiles({ name: 'workspace.json', mimeType: 'application/json', buffer: backup });
  await expect(page.locator('.collection-card')).toContainText('Invoice exception review');
  page.once('dialog', async (dialog) => {
    await dialog.accept('Finance close');
  });
  await page.getByRole('button', { name: 'Rename collection', exact: true }).click();
  await expect(page.locator('.collection-card h3')).toHaveText('Finance close');
  await page.getByRole('button', { name: 'Remove collection', exact: true }).click();
  await expect(page.locator('.collection-card')).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo collection removal', exact: true }).click();
  await expect(page.locator('.collection-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Unpin Invoice exception review', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Pinned workflows', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Unpin Invoice exception review', exact: true })).toHaveCount(
    0,
  );
});
test('quality templates provide a manual clipboard fallback and stay clear about verification', async ({
  page,
}) => {
  await page.goto('/?view=quality');
  await expect(page.locator('.quality-choices button')).toHaveCount(9);
  await page.getByRole('button', { name: 'Numerical accuracy', exact: true }).click();
  await expect(page.locator('.quality-detail pre')).toContainText('percentage points');
  await expect(
    page.getByText('This website does not inspect or verify your output.', { exact: false }),
  ).toBeVisible();
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(Error('blocked')) },
      configurable: true,
    }),
  );
  await page.getByRole('button', { name: 'Copy review prompt', exact: true }).click();
  await expect(page.getByLabel('Copy this text manually')).toContainText('numerators');
});
test('blocked storage reports pin failure while leaving the workflow usable', async ({ page }) => {
  await page.goto('/?view=workflows&workflow=invoice-review');
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw Error('quota');
    };
  });
  await page.getByRole('button', { name: 'Pin workflow', exact: true }).click();
  await expect(page.locator('.workspace-error')).toContainText('quota');
  await expect(page.getByRole('button', { name: 'Copy step 1 prompt' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pin workflow', exact: true })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
});
test('new pages and populated workspace pass accessibility checks and phone layouts', async ({ page }) => {
  for (const path of [
    '/?view=workflows',
    '/?view=workflows&department=Finance',
    '/?view=workflows&workflow=invoice-review',
    '/?view=quality',
    '/?view=saved',
  ]) {
    await page.goto(path);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(axe.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.failureSummary) }))).toEqual(
      [],
    );
  }
  await page.goto('/?view=workflows&workflow=invoice-review');
  await page.getByRole('button', { name: 'Pin workflow', exact: true }).click();
  await page.getByRole('button', { name: 'My Workspace', exact: true }).click();
  await page.getByLabel('Collection name').fill('My checks');
  await page.getByRole('button', { name: 'Create collection' }).click();
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of [
      '/',
      '/?view=workflows',
      '/?view=workflows&workflow=management-pack',
      '/?view=quality',
      '/?view=saved',
    ]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});
