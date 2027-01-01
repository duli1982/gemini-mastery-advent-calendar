import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { advent2027, adventReferences, adventPracticePrompt, adventJobAid } from '../src/content/advent2027';
import {
  adventAvailable,
  adventBooksAvailable,
  adventSeason,
  adventSummary,
  validateCampaign,
  readCampaign,
  mergeCampaign,
  adventKey,
  emptyCampaign,
} from '../src/lib/advent';
import { workspaceBackup, readWorkspaceBackup } from '../src/lib/templates';
import { emptyWorkspace } from '../src/lib/workspace';
import { emptyLearning } from '../src/lib/learning';
import { emptyProgress, backupText, parseRoute, progressKey, readResume, resumeKey } from '../src/lib/core';
import { restoreBackup } from '../src/lib/restore';
function memory() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      data.set(k, v);
    },
    removeItem: (k: string) => {
      data.delete(k);
    },
  };
}
test('all 24 new discoveries contain complete and separate practice and work material', () => {
  assert.equal(advent2027.length, 24);
  assert.equal(new Set(advent2027.map((a) => a.id)).size, 24);
  assert.deepEqual(
    advent2027.map((a) => a.day),
    Array.from({ length: 24 }, (_, i) => i + 1),
  );
  for (const a of advent2027) {
    assert.equal(a.steps.length, 3);
    assert.ok(a.inputs.length >= 2 && a.checks.length >= 3);
    assert.ok(a.prompt.length > 100 && a.workPrompt.length > a.prompt.length);
    assert.ok(a.sample.length > 100 && a.answer.length > 100);
    assert.ok(a.template.length > 30 && a.fallback.length > 50);
    assert.ok(a.refs.every((k) => adventReferences[k].url.startsWith('https://support.google.com/')));
    assert.ok(adventPracticePrompt(a).includes(a.sample));
    assert.ok(!adventPracticePrompt(a).includes(a.answer));
    assert.ok(!adventJobAid(a).includes(a.sample));
    assert.ok(adventJobAid(a).includes(a.workPrompt));
  }
});
for (const timezone of ['UTC', 'Europe/Budapest', 'America/New_York', 'Asia/Tokyo'])
  test('2027 local midnight and permanent 2026 access in ' + timezone, () => {
    const script = `import assert from 'node:assert/strict';import {adventAvailable,adventBooksAvailable} from './src/lib/advent.ts';import {isUnlocked} from './src/lib/core.ts';assert.equal(adventAvailable(1,new Date(2027,10,30,23,59,59,999)),false);assert.equal(adventAvailable(1,new Date(2027,11,1)),true);assert.equal(adventAvailable(2,new Date(2027,11,1,23,59,59)),false);assert.equal(adventBooksAvailable(new Date(2027,11,23,23,59,59)),false);assert.equal(adventBooksAvailable(new Date(2027,11,24)),true);assert.equal(adventAvailable(24,new Date(2028,0,1)),true);assert.equal(isUnlocked(24,new Date(2027,0,1)),true);`;
    const r = spawnSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', script], {
      env: { ...process.env, TZ: timezone },
      encoding: 'utf8',
    });
    assert.equal(r.status, 0, r.stderr);
  });
test('calendar routes preserve legacy IDs and reject cross-edition or invalid doors', () => {
  assert.deepEqual(parseRoute('?view=advent&edition=2027&door=24'), {
    track: null,
    day: null,
    view: 'advent',
    door: 24,
  });
  for (const q of [
    '?view=advent&edition=2026',
    '?view=advent&edition=2028',
    '?view=advent&door=25',
    '?view=advent&door=0',
    '?view=advent&door=2.5',
    '?view=learn&door=1',
  ])
    assert.deepEqual(parseRoute(q), { track: null, day: null });
  assert.deepEqual(parseRoute('?track=business&day=5'), { track: 'business', day: 5 });
  const storage = memory();
  storage.setItem(resumeKey, 'view=advent&edition=2027&door=2');
  assert.equal(readResume(storage)?.door, 2);
});
test('season and reminders do not repeat the campaign in later years', () => {
  assert.equal(adventSeason(new Date(2027, 10, 30)), false);
  assert.equal(adventSeason(new Date(2027, 11, 1)), true);
  assert.equal(adventSeason(new Date(2028, 11, 1)), false);
  assert.equal(adventSummary({}, new Date(2027, 11, 8)).today, 8);
  assert.equal(adventSummary({}, new Date(2028, 11, 8)).today, null);
  assert.equal(adventSummary({}, new Date(2028, 0, 1)).available.length, 24);
  assert.equal(adventSummary({}, new Date(2027, 0, 1), true).available.length, 24);
  assert.equal(adventSummary({}, new Date(2027, 0, 1), true).today, null);
});
test('v5 backup round trip isolates 2027 flags and accepts every prior format', () => {
  const legacy = { 'business-01': { ...emptyProgress(), tried: true } },
    campaign = { 'advent-2027-01': { ...emptyProgress(), saved: true, used: true } };
  assert.deepEqual(
    readWorkspaceBackup(workspaceBackup(legacy, [], emptyWorkspace(), emptyLearning(), campaign))
      .campaign2027,
    campaign,
  );
  for (const version of [2, 3, 4]) {
    const data = {
      format: 'smarter-work-workspace',
      version,
      legacy: JSON.parse(backupText(legacy)),
      templates: [],
      organisation: emptyWorkspace(),
      learning: emptyLearning(),
    };
    assert.deepEqual(readWorkspaceBackup(JSON.stringify(data)).campaign2027, {});
  }
  assert.deepEqual(readWorkspaceBackup(backupText(legacy)).campaign2027, {});
  const storage = memory();
  restoreBackup(storage, workspaceBackup(legacy, [], emptyWorkspace(), emptyLearning(), campaign));
  assert.deepEqual(readCampaign(storage), campaign);
  assert.equal(JSON.parse(storage.getItem(progressKey('business'))!)['advent-2027-01'], undefined);
  assert.equal(
    mergeCampaign(campaign, { 'advent-2027-01': { ...emptyProgress(), tried: true } })['advent-2027-01']
      .saved,
    true,
  );
});
test('malformed campaign input and failed import do not clear saved progress', () => {
  assert.throws(() => validateCampaign({ 'business-01': emptyProgress() }));
  assert.throws(() => validateCampaign({ 'advent-2027-25': emptyProgress() }));
  assert.throws(() => validateCampaign({ 'advent-2027-01': { saved: 'true' } }));
  const storage = memory();
  storage.setItem(adventKey, JSON.stringify({ 'advent-2027-01': { ...emptyProgress(), saved: true } }));
  const before = [...storage.data];
  let writes = 0;
  const bad = {
    ...storage,
    setItem(k: string, v: string) {
      if (++writes === 2) throw Error('quota');
      storage.setItem(k, v);
    },
  };
  assert.throws(
    () => restoreBackup(bad, workspaceBackup({}, [], emptyWorkspace(), emptyLearning(), emptyCampaign())),
    /Existing browser data was restored/,
  );
  assert.deepEqual([...storage.data], before);
});
test('a large valid workspace export can be restored while oversized input is refused', async () => {
  const { defaultOptions } = await import('../src/lib/templates');
  const templates = Array.from({ length: 80 }, (_, i) => ({
    id: 'template-' + i,
    activityId: 'advent-2027-01',
    name: 'Report ' + i,
    prompt: 'x'.repeat(15000),
    updatedAt: '2026-12-30T12:00:00Z',
    options: defaultOptions,
  }));
  const text = workspaceBackup({}, templates);
  assert.ok(text.length > 1000000);
  assert.deepEqual(readWorkspaceBackup(text).templates, templates);
  assert.throws(() => readWorkspaceBackup('x'.repeat(10000001)), /10 MB/);
});
