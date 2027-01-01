import { test, expect } from './fixtures';
import { journeys } from '../../src/content/starts';
import AxeBuilder from '@axe-core/playwright';

for (const width of [375, 1366]) {
  test('all nine task journeys open usable prompts at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.clock.install({ time: new Date('2027-03-01T10:00:00Z') });
    for (const journey of journeys) {
      await page.goto('http://127.0.0.1:3007/');
      await page.getByRole('button', { name: journey.title, exact: true }).click();
      const choices = page.locator('.task-options');
      await expect(choices).toContainText(journey.question);
      await expect(choices.locator('div button')).toHaveCount(journey.options.length);
      await expect(page.locator('.catalogue-card').first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await choices.locator('div button').first().click();
      await expect(page.getByRole('button', { name: 'Copy work prompt' })).toBeVisible();
      await expect(page.getByRole('dialog')).toContainText(journey.options[0][1]);
      await page.keyboard.press('Escape');
      await expect(choices).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}

test('back restores filters, search and scroll position', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/?view=discover');
  await page.getByRole('searchbox').fill('invoice');
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  await page.getByLabel('Track filter').selectOption('business');
  const result = page.locator('.catalogue-card button').first();
  await result.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY);
  await result.click();
  await page.goBack();
  await expect(page.getByRole('searchbox')).toHaveValue('invoice');
  await expect(page.getByLabel('Track filter')).toHaveValue('business');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(y);
});

test('draft link follows selection and cancelling undo protects new text', async ({ page }) => {
  await page.goto('/?view=community');
  const title = page.getByLabel('Workflow title', { exact: true });
  const menu = page.getByLabel('Saved local drafts');
  for (const name of ['First', 'Second']) {
    await menu.selectOption('');
    await title.fill(name);
    await page.getByText('Save local draft', { exact: true }).click();
    await expect(page.getByText('Draft saved locally. It has not been submitted.')).toBeVisible();
  }
  await menu.selectOption({ label: 'First' });
  await expect(title).toHaveValue('First');
  await page.reload();
  await expect(title).toHaveValue('First');
  await page.getByText('Remove local draft', { exact: true }).click();
  await title.fill('Unsaved text');
  page.once('dialog', (d) => d.dismiss());
  await page.getByText('Undo draft removal', { exact: true }).click();
  await expect(title).toHaveValue('Unsaved text');
  page.once('dialog', (d) => d.accept());
  await page.getByText('Undo draft removal', { exact: true }).click();
  await expect(title).toHaveValue('First');
});

test('locked preview preserves workflow and quick mode', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-03-01T10:00:00Z') });
  const site = 'http://127.0.0.1:3007/';
  await page.goto(site + '?view=workflows&workflow=invoice-review');
  await page.getByText('Quick', { exact: true }).click();
  await page.goto(site + '?view=advent&door=24');
  await page.getByText('Continue where I stopped', { exact: true }).click();
  await expect(page.getByText('Copy quick prompt', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'My Workspace', exact: true }).click();
  await expect(page.locator('.recent-tasks button').first()).toContainText('Invoice exception review');
  await expect(page.locator('.recent-tasks')).not.toContainText('Productivity Plan');
});

test('email choices and saved prompt pass accessibility checks and reopen the same template', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?view=discover&q=email');
  const check = async () =>
    expect(
      (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations.map(
        (v) => v.id,
      ),
    ).toEqual([]);
  await check();
  await page.getByText('Summarise an email thread', { exact: true }).click();
  await page.getByText('Customise this prompt', { exact: true }).click();
  await page.getByText('Save my template', { exact: true }).click();
  await expect(page.getByRole('dialog').getByText('Template saved in My Workspace.')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'My Workspace', exact: true }).click();
  await check();
  await page.getByText('Open source activity', { exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Summarise an email thread');
});
