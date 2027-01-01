import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';
import { starts } from '../../src/content/starts';

const site = 'http://127.0.0.1:3007';
const accessible = async (page: Page) =>
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations.map(
      (v) => v.id,
    ),
  ).toEqual([]);
const fits = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2027-01-04T10:00:00Z') });
});

test('everyday searches offer quick templates or the closest matches', async ({ page }) => {
  await page.goto(site + '/?view=discover&q=reply+to+an+email');
  await page.getByRole('button', { name: 'Reply to an email', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Reply to an email');
  await page.goto(site + '/?view=discover&q=customer+calendar');
  await expect(page.getByRole('heading', { name: 'Closest matches' })).toBeVisible();
  await accessible(page);
  await page.getByRole('searchbox').fill('emial');
  await expect(page.getByText('Showing results for “email”.')).toBeVisible();
});

test('a person can write, edit, favourite and copy their own prompt from Home', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto(site + '/?view=saved');
  await page.getByRole('button', { name: 'Write your own prompt' }).click();
  await page.getByLabel('Prompt name').fill('Client update');
  await page.getByLabel('Prompt text').fill('Draft an update.');
  await accessible(page);
  await page.getByRole('button', { name: 'Save prompt' }).click();
  await page.getByRole('button', { name: 'Edit Client update' }).click();
  await page.getByLabel('Prompt text').fill('Draft a short update.');
  await page.getByRole('button', { name: 'Save prompt' }).click();
  await page.getByRole('button', { name: 'Favourite Client update' }).click();
  await expect(page.getByRole('button', { name: 'Favourite Client update' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await fits(page);
  await accessible(page);
  await page.goto(site + '/');
  await page.getByRole('button', { name: 'Copy prompt: Client update' }).click();
  await expect(page.getByText('Copied. Ready for your approved Google tool.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('Draft a short update.');
  await fits(page);
  await accessible(page);
  await page.goto(site + '/?view=saved');
  await page.getByRole('button', { name: 'Remove Client update' }).click();
  await page.getByRole('button', { name: 'Undo prompt removal' }).click();
  await expect(page.getByRole('heading', { name: 'Client update' })).toBeVisible();
});

test('a workflow step can be customised, saved and reopened', async ({ page }) => {
  await page.goto(site + '/?view=workflows&workflow=weekly-report');
  const step = page.locator('#step-1');
  await step.getByText('Customise this prompt', { exact: true }).click();
  await step.getByLabel('Audience', { exact: true }).fill('Team leads');
  await step.getByRole('button', { name: 'Save my template' }).click();
  await expect(step.getByText('Template saved in My Workspace.')).toBeVisible();
  await accessible(page);
  await page.getByRole('button', { name: 'My Workspace', exact: true }).click();
  await page.getByRole('button', { name: 'Open source activity' }).click();
  await expect(page).toHaveURL(/workflow=weekly-report/);
});

test('a damaged prompt leaves the others and the backup usable', async ({ page }) => {
  await page.goto(site + '/?view=saved');
  await page.evaluate(() => {
    const good = {
      id: 'template-good',
      activityId: 'own-prompt',
      name: 'Good prompt',
      prompt: 'Draft.',
      updatedAt: '2027-01-01T10:00:00Z',
      options: { audience: '', tone: '', format: '', outcome: '', language: '', requirements: '' },
    };
    localStorage.setItem(
      'smarter-work:workspace:templates:v1',
      JSON.stringify([good, { ...good, id: 'template-bad', updatedAt: 'no' }]),
    );
  });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Good prompt' })).toBeVisible();
  await expect(page.getByText(/One saved prompt is damaged/)).toBeVisible();
  await accessible(page);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export toolkit backup' }).click();
  await download;
  await page.getByRole('button', { name: 'Remove damaged' }).click();
  await expect(page.getByText(/One saved prompt is damaged/)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Good prompt' })).toBeVisible();
});

test('used marks stay with one quick template', async ({ page }) => {
  await page.goto(site + '/?view=toolkit&start=write');
  await page.getByRole('button', { name: 'Mark as used at work' }).click();
  await expect(page.getByRole('button', { name: 'Used in my work' })).toBeVisible();
  await page.goto(site + '/?view=toolkit&start=thread');
  await expect(page.getByRole('button', { name: 'Mark as used at work' })).toBeVisible();
  await page.goto(site + '/?view=toolkit&start=write');
  await expect(page.getByRole('button', { name: 'Used in my work' })).toBeVisible();
});

test('Home shows the December calendar only when it is close', async ({ page }) => {
  await page.goto(site + '/');
  await expect(page.getByRole('heading', { name: 'Start with a task' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Advent Calendar 2027' })).toHaveCount(0);
  await page.clock.setSystemTime(new Date('2027-11-02T10:00:00Z'));
  await page.reload();
  await expect(page.getByRole('button', { name: 'Advent Calendar 2027' })).toBeVisible();
});

test('blanks can be filled before copying and are not stored', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto(site + '/?view=toolkit');
  await page.getByRole('button', { name: 'Write a job description' }).click();
  await page.getByLabel('[job title]').fill('Payroll specialist');
  await expect(page.getByText('1 blank stays in [brackets] when you copy.')).toBeVisible();
  await page.getByText('Customise this prompt', { exact: true }).click();
  await page.getByLabel('Tone', { exact: true }).selectOption('Formal');
  await expect(page.getByLabel('Prompt to copy')).toContainText('Tone: Formal');
  await page.getByRole('button', { name: 'Save my template' }).click();
  await page.getByRole('button', { name: 'Copy work prompt' }).click();
  await expect(page.locator('.lesson-feedback')).toContainText('Copied to clipboard.');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('job description for Payroll specialist in [team]');
  expect(copied).toContain('Tone: Formal');
  expect(copied.replace(/\r\n/g, '\n')).toBe(await page.getByLabel('Prompt to copy').textContent());
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain(
    'Payroll specialist',
  );
  await fits(page);
  await accessible(page);
});

test('the quick templates page lists every template', async ({ page }) => {
  await page.goto(site + '/?view=toolkit');
  await expect(page.locator('.template-groups button')).toHaveCount(starts.length);
  await accessible(page);
});

test('extra workflow sections are folded until opened', async ({ page }) => {
  await page.goto(site + '/?view=workflows&workflow=weekly-report');
  const copy = page.getByRole('button', { name: 'Copy workflow output template' });
  await expect(copy).not.toBeVisible();
  await page.getByText('Reusable output template', { exact: true }).click();
  await expect(copy).toBeVisible();
  await page.getByText('Final review before you send', { exact: true }).click();
  await expect(page.getByRole('button', { name: 'Copy review prompt' })).toBeVisible();
  await accessible(page);
});

test('a saved prompt with blanks can be filled and copied from Home', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(site + '/?view=toolkit&start=write');
  await page.getByText('Customise this prompt', { exact: true }).click();
  await page.getByRole('button', { name: 'Save my template' }).click();
  await page.goto(site + '/');
  await page.getByText(/^Fill in the blanks \(/).click();
  await page.getByLabel('[topic]').fill('the new rota');
  await page.getByRole('button', { name: 'Copy prompt: Write a new email' }).click();
  await expect(page.getByText('Copied. Ready for your approved Google tool.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    '[recipient] about the new rota',
  );
  await accessible(page);
});

test('workflow documents are listed to attach instead of asked for in a box', async ({ page }) => {
  await page.goto(site + '/?view=workflows&workflow=weekly-report');
  const step = page.locator('#step-1');
  await expect(step.getByText('Attach or paste in your Google tool:')).toBeVisible();
  await expect(step.getByText('checked table, incident notes.')).toBeVisible();
  await expect(step.getByLabel('[checked table]')).toHaveCount(0);
  await expect(step.getByRole('button', { name: /^Copy/ })).toHaveCount(1);
});

test('the menu opens quick templates and fits a small phone', async ({ page }) => {
  for (const width of [1366, 390, 375, 360, 320]) {
    await page.setViewportSize({ width, height: 820 });
    await page.goto(site + '/');
    const item = page
      .getByRole('navigation', { name: 'Main navigation' })
      .getByRole('button', { name: 'Templates' });
    await item.click();
    await expect(item).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('nav [aria-current="page"]')).toHaveCount(1);
    await expect(page.locator('.template-groups')).toBeVisible();
    const overlap = await page.evaluate(() => {
      const brand = document.querySelector('.site-header .brand')!.getBoundingClientRect();
      const help = document.querySelector('.how-to-button')!.getBoundingClientRect();
      return brand.right > help.left && brand.bottom > help.top && brand.top < help.bottom;
    });
    expect(overlap).toBe(false);
    await fits(page);
  }
});

test('a choice with its own blank fills that blank and is saved with the prompt', async ({ page }) => {
  await page.goto(site + '/?view=toolkit&start=summarise');
  const prompt = page.getByLabel('Prompt to copy');
  await page.getByText('Customise this prompt', { exact: true }).click();
  await page.getByLabel('Audience', { exact: true }).fill('Shift leads');
  await expect(prompt).toContainText('document for Shift leads in');
  await expect(prompt).not.toContainText('Audience:');
  await expect(page.getByLabel('[audience]')).toHaveCount(0);
  await page.getByLabel('[number of bullet points]').fill('5');
  await page.getByRole('button', { name: 'Save my template' }).click();
  await page.goto(site + '/?view=saved');
  await page.getByText('View saved prompt', { exact: true }).click();
  await expect(page.locator('.personal-templates pre')).toContainText(
    'for Shift leads in no more than [number of',
  );
});

test('search hides empty sections and keeps the ones with results', async ({ page }) => {
  const lessons = page.getByRole('heading', { name: '2026 activities and templates' });
  await page.goto(site + '/?view=discover&q=job+description');
  await expect(page.getByRole('button', { name: 'Write a job description' })).toBeVisible();
  await expect(lessons).toHaveCount(0);
  await expect(page.getByText(/^0 |No matching/)).toHaveCount(0);
  await expect(page.getByText('1 result found')).toHaveAttribute('role', 'status');
  await accessible(page);

  await page.getByRole('searchbox').fill('invoice');
  await expect(lessons).toBeVisible();
  await expect(page.locator('.catalogue-card').first()).toBeVisible();

  await page.getByRole('searchbox').fill('qzxnothing');
  await expect(page.getByRole('heading', { name: 'No matching activities.' })).toBeVisible();
  await expect(lessons).toHaveCount(0);

  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  await page.getByLabel('Track filter').selectOption('business');
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.getByRole('searchbox')).toHaveValue('');
  await expect(lessons).toBeVisible();
});
