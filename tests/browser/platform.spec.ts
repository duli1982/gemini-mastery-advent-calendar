import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
test('homepage finds relevant work and preserves the query on refresh', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Analyse data', exact: true }).click();
  await expect(page.getByRole('searchbox')).toHaveValue('analyse data');
  await expect(page.locator('.catalogue-card').first()).toContainText('Data');
  await page.reload();
  await expect(page.getByRole('searchbox')).toHaveValue('analyse data');
  await page.getByRole('searchbox').fill('invoice exception');
  await expect(page.locator('.catalogue-card').first()).toContainText('Finance Exception Review');
  await page.getByRole('searchbox').fill('qzxnothing');
  await expect(page.getByRole('heading', { name: 'No matching activities.' })).toBeVisible();
  await page.getByRole('button', { name: 'Learn', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Learn by doing.' })).toBeVisible();
  expect(errors).toEqual([]);
});
test('custom prompt can be copied, saved, restored and backed up with legacy progress', async ({ page }) => {
  await page.goto('/?track=business&day=4');
  await page.getByText('Customise this prompt', { exact: true }).click();
  await page.getByLabel('Audience', { exact: true }).fill('Finance colleagues');
  await page.getByLabel('Desired outcome', { exact: true }).fill('Agree the next action');
  await page.getByLabel('Template name', { exact: true }).fill('My finance reply');
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(Error('blocked')) },
      configurable: true,
    }),
  );
  await page.getByRole('button', { name: 'Copy customised prompt', exact: true }).click();
  await expect(page.getByLabel('Select this text and copy it manually')).toContainText('Finance colleagues');
  await page.getByRole('button', { name: 'Save my template', exact: true }).click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'My Workspace', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'My finance reply', exact: true })).toBeVisible();
  const savedAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(savedAxe.violations.map((v) => v.id)).toEqual([]);
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export toolkit backup' }).click();
  const downloaded = await pending;
  const data = readFileSync((await downloaded.path())!);
  expect(JSON.parse(data.toString()).version).toBe(5);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByRole('heading', { name: 'My finance reply', exact: true })).toHaveCount(0);
  await page
    .getByLabel('Choose toolkit backup')
    .setInputFiles({ name: 'workspace.json', mimeType: 'application/json', buffer: data });
  await expect(page.getByRole('heading', { name: 'My finance reply', exact: true })).toBeVisible();
  await expect(
    page.locator('.catalogue-card').filter({ hasText: 'Email That Moves Work Forward' }),
  ).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'My finance reply', exact: true })).toBeVisible();
  await page.getByText('View saved prompt', { exact: true }).click();
  await expect(page.locator('.personal-templates pre')).toContainText('Agree the next action');
  await page.getByRole('button', { name: 'Remove My finance reply', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'My finance reply', exact: true })).toHaveCount(0);
});
test('prompt save failure is reported without losing the configured prompt', async ({ page }) => {
  await page.goto('/?track=business&day=4');
  await page.getByText('Customise this prompt', { exact: true }).click();
  await page.getByLabel('Audience', { exact: true }).fill('My colleagues');
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw Error('Storage quota reached');
    };
  });
  await page.getByRole('button', { name: 'Save my template', exact: true }).click();
  await expect(page.locator('.lesson-feedback')).toContainText('Storage quota reached');
  await expect(page.getByLabel('Audience', { exact: true })).toHaveValue('My colleagues');
});
test('homepage, learning and expanded builder fit phone widths', async ({ page }) => {
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of ['/', '/?view=learn', '/?view=saved', '/?track=business&day=4']) {
      await page.goto(path);
      if (path.includes('day=')) await page.getByText('Customise this prompt', { exact: true }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (path.includes('day='))
        expect(await page.locator('.lesson-scroll').evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(
          true,
        );
    }
  }
});
