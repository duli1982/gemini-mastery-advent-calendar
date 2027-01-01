import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allActivities } from '../src/content/index';
import { workflows } from '../src/content/workflows';
import { learningMonths } from '../src/content/academy';
import { automationRecipes, automationSafety, recipeText, recipeIds } from '../src/content/automation';
import {
  emptyLearning,
  emptyDraft,
  validateLearning,
  mergeLearning,
  readLearning,
  learningKey,
  contributionText,
} from '../src/lib/learning';
import { workspaceBackup, readWorkspaceBackup } from '../src/lib/templates';
import { emptyWorkspace } from '../src/lib/workspace';
import { backupText, emptyProgress, parseRoute, readResume, resumeKey } from '../src/lib/core';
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
const draft = {
  ...emptyDraft(),
  id: 'contribution-test',
  title: 'A clearer request',
  steps: 'Prepare and check a fictional brief.',
  updatedAt: '2026-12-29T12:00:00Z',
};
const learning = { savedRecipes: ['request-brief'], drafts: [draft] };
test('academy offers twelve themes with four valid existing activities each', () => {
  assert.equal(learningMonths.length, 12);
  assert.deepEqual(
    learningMonths.map((m) => m.month),
    Array.from({ length: 12 }, (_, i) => i + 1),
  );
  for (const m of learningMonths) {
    assert.equal(m.activities.length, 4);
    assert.equal(new Set(m.activities).size, 4);
    assert.ok(m.activities.every((id) => allActivities.some((a) => a.id === id)));
    assert.ok(workflows.some((w) => w.id === m.workflow));
    assert.ok(m.outcome.length > 40);
  }
});
test('ten recipes contain distinct starters, three cases, manual alternatives and source review', () => {
  assert.equal(automationRecipes.length, 10);
  assert.deepEqual(
    automationRecipes.map((r) => r.id),
    recipeIds,
  );
  for (const r of automationRecipes) {
    assert.equal(r.tests.length, 3);
    assert.ok(r.tests.every((t) => t.input.trim().length > 0 && t.expected.trim().length > 0));
    assert.ok(r.steps.length >= 3 && r.prompt.length > 100 && r.manual.length > 50);
    assert.ok(allActivities.some((a) => a.id === r.related));
    const guide = recipeText(r);
    assert.match(guide, /NOT TENANT TESTED/);
    assert.match(guide, /performs real actions/);
    assert.match(guide, /Turn off/);
    assert.match(guide, /MANUAL ALTERNATIVE/);
  }
  assert.ok(automationSafety.some((x) => x.includes('does not undo')));
});
test('phase 3 routes reject unknown recipes, invalid months and misplaced draft links', () => {
  assert.equal(parseRoute('?view=learn&month=9').month, 9);
  assert.equal(parseRoute('?view=automation&recipe=request-brief').recipe, 'request-brief');
  assert.equal(parseRoute('?view=community&draft=contribution-test').draft, 'contribution-test');
  for (const q of [
    '?view=learn&month=0',
    '?view=learn&month=13',
    '?view=automation&recipe=unknown',
    '?view=quality&recipe=request-brief',
    '?view=community&draft=bad',
    '?view=pilot&month=9',
  ])
    assert.deepEqual(parseRoute(q), { track: null, day: null });
  const storage = memory();
  storage.setItem(resumeKey, 'view=automation&recipe=request-brief');
  assert.equal(readResume(storage)?.recipe, 'request-brief');
});
test('learning state validates saves and merges contribution drafts without clearing older editions', () => {
  assert.deepEqual(validateLearning(learning), learning);
  assert.throws(() => validateLearning({ ...learning, savedRecipes: ['unknown'] }));
  assert.throws(() => validateLearning({ ...learning, drafts: [draft, draft] }));
  const merged = mergeLearning(learning, {
    savedRecipes: ['report-reminder'],
    drafts: [
      { ...draft, title: 'Old', updatedAt: '2025-01-01T12:00:00Z' },
      { ...draft, id: 'contribution-second', title: 'Second' },
    ],
  });
  assert.equal(merged.drafts.length, 2);
  assert.equal(merged.drafts[0].title, draft.title);
  assert.equal(merged.savedRecipes.length, 2);
  assert.match(contributionText(draft), /NOT SUBMITTED OR EDITORIALLY APPROVED/);
});
test('v4 round trip restores recipes and local drafts while v1 v2 v3 remain supported', () => {
  const progress = { 'business-01': { ...emptyProgress(), saved: true } };
  assert.deepEqual(
    readWorkspaceBackup(workspaceBackup(progress, [], emptyWorkspace(), learning)).learning,
    learning,
  );
  for (const version of [2, 3]) {
    const data = {
      format: 'smarter-work-workspace',
      version,
      legacy: JSON.parse(backupText(progress)),
      templates: [],
      organisation: emptyWorkspace(),
    };
    assert.deepEqual(readWorkspaceBackup(JSON.stringify(data)).learning, emptyLearning());
  }
  assert.deepEqual(readWorkspaceBackup(backupText(progress)).learning, emptyLearning());
  const storage = memory();
  restoreBackup(storage, workspaceBackup(progress, [], emptyWorkspace(), learning));
  assert.deepEqual(readLearning(storage), learning);
});
test('invalid learning references and failed writes leave prior learning state intact', () => {
  const storage = memory();
  storage.setItem(learningKey, JSON.stringify(learning));
  const before = [...storage.data];
  const data = JSON.parse(workspaceBackup({}, [], emptyWorkspace(), learning));
  data.learning.savedRecipes = ['missing'];
  assert.throws(() => restoreBackup(storage, JSON.stringify(data)));
  assert.deepEqual([...storage.data], before);
  let writes = 0;
  const failing = {
    ...storage,
    setItem(k: string, v: string) {
      if (++writes === 2) throw Error('quota');
      storage.setItem(k, v);
    },
  };
  assert.throws(
    () => restoreBackup(failing, workspaceBackup({}, [], emptyWorkspace(), emptyLearning())),
    /Existing browser data was restored/,
  );
  assert.deepEqual([...storage.data], before);
});
