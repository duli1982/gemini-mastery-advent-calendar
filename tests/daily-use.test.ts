import test from 'node:test';
import assert from 'node:assert/strict';
import { closestMatches, correctSpelling, findStarts } from '../src/lib/search';
import {
  damagedTemplates,
  defaultOptions,
  homeTemplates,
  ownPromptId,
  readTemplates,
  readWorkspaceBackup,
  removeDamagedTemplates,
  templatesKey,
  workflowTemplateId,
  workspaceBackup,
  writeTemplates,
  type SavedTemplate,
} from '../src/lib/templates';
import { emptyWorkspace, mergeWorkspace, validateWorkspace } from '../src/lib/workspace';
import { restoreBackup } from '../src/lib/restore';
import { adventPromoted } from '../src/lib/advent';

function memory() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
  };
}
const prompt = (id: string, extra: Partial<SavedTemplate> = {}): SavedTemplate => ({
  id: 'template-' + id,
  activityId: ownPromptId,
  name: id,
  prompt: 'Draft a note.',
  options: defaultOptions,
  updatedAt: '2027-01-01T10:00:00Z',
  ...extra,
});

test('quick templates are found by everyday words, plurals and US spelling', () => {
  for (const [query, id] of [
    ['reply to an email', 'reply'],
    ['emails', 'write'],
    ['summarize email', 'thread'],
    ['chase', 'follow-up'],
    ['proofread', 'improve'],
    ['linkedin message', 'write'],
    ['powerpoint', 'deck'],
  ]) {
    assert.ok(
      findStarts(query).some((start) => start.id === id),
      `${query} should find ${id}`,
    );
  }
  assert.deepEqual(findStarts('qzxnothing'), []);
  assert.deepEqual(findStarts(''), []);
});

test('common requests without an exact match still offer something relevant', () => {
  const first = (query: string) => closestMatches(query).starts.map((start) => start.id);
  assert.ok(first('summarise a document').includes('brief'));
  assert.ok(first('translate email').includes('improve'));
  assert.ok(first('job description').includes('interview'));
  assert.ok(
    closestMatches('job description').workflows.some((workflow) => workflow.id === 'recruitment-pack'),
  );
  assert.ok(closestMatches('monthly report').workflows.some((workflow) => workflow.id === 'weekly-report'));
  const none = closestMatches('qzxnothing');
  assert.equal(none.starts.length + none.workflows.length + none.activities.length, 0);
});

test('one-letter typing mistakes are corrected and real words are left alone', () => {
  assert.equal(correctSpelling('emial'), 'email');
  assert.equal(correctSpelling('meetng'), 'meeting');
  assert.equal(closestMatches('emial').corrected, 'email');
  assert.equal(correctSpelling('email meeting'), 'email meeting');
});

test('one damaged prompt does not hide, block or erase the others', () => {
  const storage = memory(),
    broken = { ...prompt('broken'), updatedAt: 'not a date' };
  storage.setItem(templatesKey, JSON.stringify([prompt('good'), broken]));
  assert.deepEqual(
    readTemplates(storage).map((item) => item.name),
    ['good'],
  );
  writeTemplates(storage, [...readTemplates(storage), prompt('new')]);
  assert.deepEqual(damagedTemplates(storage), [broken]);
  const backup = workspaceBackup({}, readTemplates(storage));
  restoreBackup(storage, backup);
  assert.deepEqual(damagedTemplates(storage), [broken]);
  removeDamagedTemplates(storage);
  assert.deepEqual(damagedTemplates(storage), []);
  assert.deepEqual(
    readTemplates(storage).map((item) => item.name),
    ['good', 'new'],
  );
});

test('own and workflow prompts survive a backup, and favourites lead on Home', () => {
  const items = [
    prompt('own'),
    prompt('flow', { activityId: workflowTemplateId('weekly-report'), favourite: true }),
  ];
  assert.deepEqual(readWorkspaceBackup(workspaceBackup({}, items)).templates, items);
  assert.deepEqual(
    homeTemplates(items).map((item) => item.name),
    ['flow'],
  );
  const plain = [1, 2, 3, 4].map((n) => prompt('p' + n, { updatedAt: `2027-01-0${n}T10:00:00Z` }));
  assert.deepEqual(
    homeTemplates(plain).map((item) => item.name),
    ['p4', 'p3', 'p2'],
  );
  assert.throws(() => workspaceBackup({}, [prompt('bad', { activityId: 'workflow-unknown' })]));
});

test('quick-template marks are separate and older saves still load', () => {
  const { usedStarts: _, ...older } = emptyWorkspace();
  assert.deepEqual(validateWorkspace(older).usedStarts, []);
  const merged = mergeWorkspace(
    { ...emptyWorkspace(), usedStarts: ['write'] },
    { ...emptyWorkspace(), usedStarts: ['write', 'thread'] },
  );
  assert.deepEqual(merged.usedStarts, ['write', 'thread']);
  assert.throws(() => validateWorkspace({ ...emptyWorkspace(), usedStarts: ['unknown'] }));
});

test('the calendar is promoted from November 2027', () => {
  assert.equal(adventPromoted(new Date(2027, 0, 1)), false);
  assert.equal(adventPromoted(new Date(2027, 9, 31)), false);
  assert.equal(adventPromoted(new Date(2027, 10, 1)), true);
  assert.equal(adventPromoted(new Date(2027, 0, 1), true), true);
});
