import { test, expect } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { advent2027 } from '../../src/content/advent2027';
const publicSite = 'http://127.0.0.1:3007';
const reviewSite = 'http://127.0.0.1:3008';

test('public 2027 dates and books remain separate from the 2026 archive', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-11-30T12:00:00Z') });
  await page.goto(publicSite + '/?view=advent&edition=2027&door=24&openAll=true');
  await expect(page.getByRole('heading', { name: /This discovery opens on 24 December 2027/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy prompt and fictional inputs' })).toHaveCount(0);
  await page.getByRole('button', { name: '← All 2027 discoveries' }).click();
  await expect(page.locator('.advent-card.locked')).toHaveCount(24);
  await expect(page.locator('.advent-page')).toHaveClass(/year-round/);
  await expect(page.getByRole('button', { name: 'Download 2027 practice workbook' })).toBeDisabled();
  await page.clock.setSystemTime(new Date('2027-12-23T12:00:00Z'));
  await page.reload();
  await expect(page.locator('.advent-card.available')).toHaveCount(23);
  await expect(page.locator('.advent-page')).toHaveClass(/festive/);
  await expect(page.getByRole('button', { name: 'Download 2027 practice workbook' })).toBeDisabled();
  await page.clock.setSystemTime(new Date('2027-12-24T12:00:00Z'));
  await page.reload();
  await expect(page.locator('.advent-card.available')).toHaveCount(24);
  await expect(page.getByRole('button', { name: 'Download 2027 practice workbook' })).toBeEnabled();
  await page.clock.setSystemTime(new Date('2028-12-01T12:00:00Z'));
  await page.reload();
  await expect(page.locator('.advent-card.available')).toHaveCount(24);
  await expect(page.locator('.advent-page')).toHaveClass(/year-round/);
  await expect(page.getByRole('button', { name: 'Open today’s 2027 door' })).toHaveCount(0);
  await page.goto(publicSite + '/?track=business&day=24');
  await expect(page.getByRole('button', { name: 'Copy work prompt', exact: true })).toBeVisible();
});

test('2027 midnight refreshes access and reminder preferences', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-11-30T22:59:59Z') });
  await page.goto(publicSite + '/?view=advent');
  await expect(page.locator('.advent-card.available')).toHaveCount(0);
  await page.clock.runFor(1500);
  await expect(page.locator('.advent-card.available')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: '2027 day 1 is ready.' })).toBeVisible();
  await page.getByRole('button', { name: 'Dismiss 2027 reminders for today' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Show 2027 calendar reminders' })).toBeVisible();
  await page.clock.setSystemTime(new Date('2027-12-01T23:00:01Z'));
  await page.clock.runFor(1100);
  await expect(page.getByRole('heading', { name: '2027 day 2 is ready.' })).toBeVisible();
  await page.getByRole('button', { name: 'Remind me next visit in 2027 calendar' }).click();
  await page.getByRole('button', { name: 'Home', exact: true }).click();
  await page.getByRole('button', { name: 'Advent Calendar 2027', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Show 2027 calendar reminders' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: '2027 day 2 is ready.' })).toBeVisible();
});

test('all 24 review discoveries contain practice and separate worked explanations', async ({ page }) => {
  test.setTimeout(60000);
  await page.clock.install({ time: new Date('2026-12-30T10:00:00Z') });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const a of advent2027) {
    await page.goto('/?view=advent&edition=2027&door=' + a.day);
    await expect(page.getByRole('heading', { name: a.title, exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Copy prompt and fictional inputs' })).toBeVisible();
    await expect(page.getByText(a.answer, { exact: true })).not.toBeVisible();
    await page.getByText('Reveal the 2027 worked explanation', { exact: true }).click();
    await expect(page.getByText(a.answer, { exact: true })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('review PDF downloads and job aids use the correct 2027 edition', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-30T10:00:00Z') });
  await page.goto(reviewSite + '/?view=advent');
  await expect(page.locator('.advent-card.available')).toHaveCount(24);
  for (const [button, file] of [
    ['Download 2027 practice workbook', 'smarter-work-2027-practice-workbook.pdf'],
    ['Download 2027 workplace guide', 'smarter-work-2027-workplace-guide.pdf'],
  ]) {
    const pending = page.waitForEvent('download');
    await page.getByRole('button', { name: button, exact: true }).click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe(file);
    expect(
      readFileSync((await download.path())!)
        .subarray(0, 5)
        .toString(),
    ).toBe('%PDF-');
  }
  await page.goto('/?view=advent&door=22');
  await page.getByRole('button', { name: 'Use this for my work', exact: true }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download 2027 job aid' }).click();
  const aid = await pending;
  const text = readFileSync((await aid.path())!, 'utf8');
  expect(text).toContain('WORKPLACE PROMPT');
  expect(text).not.toContain(advent2027[21].sample);
});

test('v5 export restores independent 2027 and legacy progress and rejects invalid imports', async ({
  page,
}) => {
  await page.goto('/?track=business&day=1');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.keyboard.press('Escape');
  await page.goto('/?view=advent&door=1');
  await page.getByRole('button', { name: 'Save 2027 discovery', exact: true }).click();
  await page.getByRole('button', { name: 'Mark 2027 activity as tried' }).click();
  await page.getByRole('button', { name: 'Mark 2027 discovery as used' }).click();
  await page.getByRole('button', { name: 'Use this for my work', exact: true }).click();
  await page.getByText('Customise this prompt', { exact: true }).click();
  await page.getByLabel('Audience', { exact: true }).fill('My service team');
  await page.getByLabel('Template name', { exact: true }).fill('My 2027 workspace brief');
  await page.getByRole('button', { name: 'Save my template', exact: true }).click();
  await page.getByRole('button', { name: 'My Workspace', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Build Your Personal AI Workspace', exact: true }),
  ).toBeVisible();
  await page.getByLabel('Collection name', { exact: true }).fill('2027 team practice');
  await page.getByRole('button', { name: 'Create collection', exact: true }).click();
  await page.getByLabel('Add to 2027 team practice', { exact: true }).selectOption('advent:advent-2027-01');
  await page.getByRole('button', { name: 'Add item', exact: true }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export toolkit backup' }).click();
  const download = await pending;
  const data = readFileSync((await download.path())!);
  expect(JSON.parse(data.toString()).version).toBe(5);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page
    .getByLabel('Choose toolkit backup')
    .setInputFiles({ name: 'workspace.json', mimeType: 'application/json', buffer: data });
  await expect(
    page.getByRole('button', { name: 'Build Your Personal AI Workspace', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.catalogue-card').filter({ hasText: 'Five-Minute Work Brief' })).toHaveCount(1);
  const state = await page.evaluate(() => ({
    old: JSON.parse(localStorage.getItem('smarter-work:2026:business')!),
    fresh: JSON.parse(localStorage.getItem('smarter-work:2027:advent')!),
  }));
  expect(state.old['business-01'].saved).toBe(true);
  expect(state.fresh['advent-2027-01']).toEqual({ opened: true, tried: true, saved: true, used: true });
  expect(state.old['advent-2027-01']).toBeUndefined();
  const savedPrompt = page
    .locator('.personal-templates .catalogue-card')
    .filter({ hasText: 'My 2027 workspace brief' });
  await expect(savedPrompt).toHaveCount(1);
  await savedPrompt.getByRole('button', { name: 'Open source activity', exact: true }).click();
  await expect(page).toHaveURL(/view=advent.*door=1/);
  await page.getByRole('button', { name: 'My Workspace', exact: true }).click();
  await page
    .locator('.collection-card')
    .filter({ hasText: '2027 team practice' })
    .getByRole('button', { name: '2027 discovery — Build Your Personal AI Workspace', exact: true })
    .click();
  await expect(page).toHaveURL(/view=advent.*door=1/);
  await page.getByRole('button', { name: 'My Workspace', exact: true }).click();
  const bad = JSON.parse(data.toString());
  bad.campaign2027 = { 'advent-2027-25': { opened: true, tried: true, saved: true, used: true } };
  await page.getByLabel('Choose toolkit backup').setInputFiles({
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(bad)),
  });
  await expect(page.locator('.backup-message')).toContainText('Invalid 2027');
  await expect(
    page.getByRole('button', { name: 'Build Your Personal AI Workspace', exact: true }),
  ).toBeVisible();
});

test('calendar storage and clipboard failures preserve access to readable instructions', async ({ page }) => {
  await page.goto('/?view=advent&door=1');
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw Error('quota');
    };
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(Error('blocked')) },
      configurable: true,
    });
  });
  await page.getByRole('button', { name: 'Save 2027 discovery' }).click();
  await expect(page.locator('.workspace-error')).toContainText('could not be saved');
  await page.getByRole('button', { name: 'Copy prompt and fictional inputs' }).click();
  await expect(page.getByLabel('Copy this text manually')).toContainText('FICTIONAL TRAINING INPUTS');
  await expect(page.getByRole('button', { name: 'Save 2027 discovery' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
});

test('seasonal calendar and both activity modes pass accessibility and phone layouts', async ({ page }) => {
  for (const path of ['/?view=advent', '/?view=advent&door=1']) {
    await page.goto(path);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(axe.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.failureSummary) }))).toEqual(
      [],
    );
  }
  await page.getByRole('button', { name: 'Use this for my work' }).click();
  await page.getByText('Customise this prompt', { exact: true }).click();
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of ['/?view=advent', '/?view=advent&door=1']) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});
