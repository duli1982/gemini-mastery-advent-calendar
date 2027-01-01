import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { automationRecipes } from '../../src/content/automation';
test('academy offers monthly picks, preserved progress and an honest December campaign state', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'smarter-work:2026:guided',
      JSON.stringify({ 'guided-21': { opened: true, tried: true, saved: true, used: false } }),
    ),
  );
  await page.goto('/?view=learn&month=9');
  await expect(page.locator('.month-grid button')).toHaveCount(12);
  await expect(page.locator('.academy-card')).toHaveCount(4);
  await expect(page.getByText('1 of 4 activities marked tried', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: /September Workspace Studio/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page
    .locator('.academy-card')
    .filter({ hasText: 'First Workspace Studio Flow' })
    .getByRole('button')
    .click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page).toHaveURL(/track=guided&day=21/);
  await page.keyboard.press('Escape');
  await page.goto('/?view=learn&month=12');
  await expect(page.getByRole('heading', { name: 'The 2027 Advent Calendar' })).toBeVisible();
  await page.getByRole('button', { name: 'Open the 2026 Advent Calendar' }).click();
  await expect(page.locator('.activity-card')).toHaveCount(24);
});
test('automation recipe discovery, source links and fictional test plans are complete', async ({ page }) => {
  await page.goto('/?view=automation');
  await expect(page.locator('.automation-card')).toHaveCount(10);
  await page.getByLabel('Recipe type', { exact: true }).selectOption('Email');
  await expect(page.locator('.automation-card')).toHaveCount(4);
  await page.getByRole('searchbox').fill('qzxnothing');
  await expect(page.getByRole('heading', { name: 'No matching recipes' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear recipe filters' }).click();
  await expect(page.locator('.automation-card')).toHaveCount(10);
  for (const r of automationRecipes) {
    await page.goto('/?view=automation&recipe=' + r.id);
    await expect(page.getByRole('heading', { name: r.title, exact: true })).toBeVisible();
    await expect(page.locator('.recipe-test')).toHaveCount(3);
    await expect(page.getByText(r.tests[0].expected, { exact: true })).not.toBeVisible();
    await page.getByText('Show expected outcome', { exact: true }).first().click();
    await expect(page.getByText(r.tests[0].expected, { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Human review, approval and disabling' })).toBeVisible();
  }
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download recipe guide' }).click();
  const file = await pending;
  expect(readFileSync((await file.path())!, 'utf8')).toContain('NOT TENANT TESTED');
});
test('local contributions and saved recipes survive backup and remain unsubmitted', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('http://127.0.0.1:')) external.push(r.url());
  });
  await page.goto('/?view=automation&recipe=request-brief');
  await page.getByRole('button', { name: 'Save recipe', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Recipe saved' })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/?view=community');
  await page.getByLabel('Workflow title', { exact: true }).fill('A clearer training brief');
  await page.getByLabel('Task and intended deliverable', { exact: true }).fill('A checked request summary');
  await page
    .getByLabel('Steps and prompts', { exact: true })
    .fill('Read the fictional request. Extract fields. Check missing dates.');
  await page.getByLabel('Quality checks', { exact: true }).fill('Compare each field with the source.');
  await page.getByRole('button', { name: 'Save local draft', exact: true }).click();
  await expect(
    page.getByText('Draft saved locally. It has not been submitted.', { exact: true }),
  ).toBeVisible();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download contribution draft' }).click();
  const draftFile = await pending;
  expect(readFileSync((await draftFile.path())!, 'utf8')).toContain('NOT SUBMITTED OR EDITORIALLY APPROVED');
  await page.reload();
  await page
    .getByLabel('Saved local drafts', { exact: true })
    .selectOption({ label: 'A clearer training brief' });
  await expect(page.getByLabel('Workflow title', { exact: true })).toHaveValue('A clearer training brief');
  await page.getByRole('button', { name: 'My Workspace', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Incoming email to structured request', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'A clearer training brief', exact: true })).toBeVisible();
  const backupPending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export toolkit backup' }).click();
  const backupFile = await backupPending;
  const data = readFileSync((await backupFile.path())!);
  expect(JSON.parse(data.toString()).version).toBe(5);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page
    .getByLabel('Choose toolkit backup')
    .setInputFiles({ name: 'learning.json', mimeType: 'application/json', buffer: data });
  await expect(page.getByRole('button', { name: 'A clearer training brief', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'A clearer training brief', exact: true }).click();
  await expect(page.getByLabel('Steps and prompts', { exact: true })).toHaveValue(
    'Read the fictional request. Extract fields. Check missing dates.',
  );
  await expect(page.getByText('Local draft · not submitted', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Remove local draft', exact: true }).click();
  await expect(page.getByLabel('Workflow title', { exact: true })).toHaveValue('');
  await page.getByRole('button', { name: 'Undo draft removal', exact: true }).click();
  await expect(page.getByLabel('Workflow title', { exact: true })).toHaveValue('A clearer training brief');
  expect(external).toEqual([]);
});
test('blocked storage and clipboard leave recipe instructions usable', async ({ page }) => {
  await page.goto('/?view=automation&recipe=request-brief');
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw Error('quota');
    };
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(Error('blocked')) },
      configurable: true,
    });
  });
  await page.getByRole('button', { name: 'Save recipe', exact: true }).click();
  await expect(page.locator('.workspace-error')).toContainText('quota');
  await page.getByRole('button', { name: 'Copy recipe instructions' }).click();
  await expect(page.getByLabel('Copy this text manually')).toContainText('requester');
});
test('pilot exports a blank observation sheet and usable protocol', async ({ page }) => {
  await page.goto('/?view=pilot');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download blank observation CSV' }).click();
  const file = await pending;
  const csv = readFileSync((await file.path())!, 'utf8');
  expect(csv).toContain('Trial correction minutes');
  expect(csv.trim().split('\n')).toHaveLength(2);
  expect(csv.split('\n')[1].replace(/,/g, '').trim()).toBe('');
  await page.getByText('The flow used the wrong text', { exact: true }).click();
  await expect(page.getByText(/Replace literal bracketed labels/)).toBeVisible();
});
test('academy automation community and pilot pass accessibility and phone-width checks', async ({ page }) => {
  const paths = [
    '/?view=learn&month=9',
    '/?view=automation',
    '/?view=automation&recipe=missing-information',
    '/?view=community',
    '/?view=pilot',
  ];
  for (const path of paths) {
    await page.goto(path);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(axe.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.failureSummary) }))).toEqual(
      [],
    );
  }
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of paths) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});
