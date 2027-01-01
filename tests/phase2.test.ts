import { emptyCampaign } from '../src/lib/advent';
import { emptyLearning } from '../src/lib/learning';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allActivities } from '../src/content/index';
import {
  workflows,
  workflowDepartments,
  workflowMatches,
  workflowText,
  appLinks,
} from '../src/content/workflows';
import { qualityChecks } from '../src/content/quality';
import {
  emptyWorkspace,
  validateWorkspace,
  mergeWorkspace,
  workspaceKey,
  readWorkspace,
} from '../src/lib/workspace';
import { workspaceBackup, readWorkspaceBackup, templatesKey, defaultOptions } from '../src/lib/templates';
import { backupText, emptyProgress, parseRoute, progressKey } from '../src/lib/core';
import { restoreBackup } from '../src/lib/restore';
const progress = { 'business-19': { ...emptyProgress(), saved: true, used: true } };
const organisation = {
  ...emptyWorkspace(),
  pinnedWorkflows: ['invoice-review'],
  usedWorkflows: ['invoice-review'],
  recentWorkflows: ['invoice-review'],
  collections: [
    {
      id: 'collection-finance',
      name: 'Finance close',
      items: ['workflow:invoice-review', 'activity:business-19'],
    },
  ],
};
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
test('all ten workflows connect complete inputs, stages, practice and review', () => {
  assert.equal(workflows.length, 10);
  assert.equal(new Set(workflows.map((w) => w.id)).size, 10);
  for (const w of workflows) {
    assert.equal(w.steps.length, 3);
    assert.ok(w.inputs.length >= 3);
    assert.ok(w.sample.length > 120);
    assert.ok(w.answer.length > 120);
    assert.ok(w.template.includes('\t'));
    assert.ok(w.quickPrompt.length > 200);
    assert.ok(
      w.steps.every(
        (s) => s.prompt.length > 120 && s.output.length > 10 && s.check.length > 20 && appLinks[s.tool],
      ),
    );
    assert.ok(w.related.every((id) => allActivities.some((a) => a.id === id)));
    assert.ok(qualityChecks.some((q) => q.id === w.quality));
    assert.ok(workflowText(w).includes('FICTIONAL PRACTICE INPUTS'));
  }
  assert.ok(workflowDepartments.every((d) => workflows.some((w) => w.departments.includes(d))));
});
test('every quality category guides a human evidence check', () => {
  assert.equal(qualityChecks.length, 9);
  assert.equal(new Set(qualityChecks.map((q) => q.id)).size, 9);
  assert.ok(qualityChecks.every((q) => q.prompt.includes('[') && q.question.endsWith('?')));
});
test('department and task discovery combine filters without hiding other departments', () => {
  assert.ok(
    workflowMatches(
      workflows.find((w) => w.id === 'invoice-review')!,
      'invoice',
      'Finance',
      'Sheets',
      30,
    ),
  );
  assert.equal(workflowMatches(workflows[0], '', 'Recruitment'), false);
  assert.equal(workflowMatches(workflows[0], '', 'Reporting', 'Slides'), false);
  assert.equal(workflowMatches(workflows[0], '', 'Reporting', 'Sheets', 20), false);
});
test('new deep links validate workflow and department while preserving legacy routing', () => {
  assert.equal(
    parseRoute('?view=workflows&workflow=invoice-review&department=Finance').workflow,
    'invoice-review',
  );
  assert.equal(parseRoute('?view=quality').view, 'quality');
  for (const q of [
    '?view=workflows&workflow=missing',
    '?view=workflows&department=missing',
    '?view=quality&workflow=invoice-review',
  ])
    assert.deepEqual(parseRoute(q), { track: null, day: null });
  assert.deepEqual(parseRoute('?track=business&day=19'), { track: 'business', day: 19 });
});
test('v3 backups round trip organisation, while v1 and v2 remain importable', () => {
  const template = {
    id: 'template-combined',
    activityId: 'business-19',
    name: 'Review prompt',
    prompt: 'Use permitted inputs only.',
    options: defaultOptions,
    updatedAt: '2026-12-29T12:00:00Z',
  };
  assert.deepEqual(readWorkspaceBackup(workspaceBackup(progress, [template], organisation)), {
    progress,
    templates: [template],
    organisation,
    learning: emptyLearning(),
    campaign2027: emptyCampaign(),
  });
  const old = backupText(progress);
  assert.deepEqual(readWorkspaceBackup(old).organisation, emptyWorkspace());
  assert.deepEqual(
    readWorkspaceBackup(
      JSON.stringify({
        format: 'smarter-work-workspace',
        version: 2,
        legacy: JSON.parse(old),
        templates: [],
      }),
    ).progress,
    progress,
  );
  const a = {
    ...emptyWorkspace(),
    collections: [{ id: 'collection-old', name: 'Finance close', items: ['workflow:weekly-report'] }],
  };
  assert.equal(mergeWorkspace(a, organisation).collections.length, 1);
  assert.equal(mergeWorkspace(a, organisation).collections[0].items.length, 3);
});
test('invalid references and duplicate collections are rejected before writes', () => {
  assert.throws(() => validateWorkspace({ ...organisation, pinnedWorkflows: ['nonexistent'] }));
  assert.throws(() =>
    validateWorkspace({
      ...organisation,
      collections: [...organisation.collections, ...organisation.collections],
    }),
  );
  const storage = memory();
  storage.setItem(workspaceKey, JSON.stringify(organisation));
  const original = [...storage.data];
  const bad = JSON.parse(workspaceBackup(progress, [], organisation));
  bad.organisation.collections[0].items = ['workflow:nonexistent'];
  assert.throws(() => restoreBackup(storage, JSON.stringify(bad)));
  assert.deepEqual([...storage.data], original);
});
test('import failure rolls back persisted keys and successful import merges without clearing progress', () => {
  const storage = memory();
  storage.setItem(templatesKey, '[]');
  storage.setItem(workspaceKey, JSON.stringify(emptyWorkspace()));
  storage.setItem(
    progressKey('guided'),
    JSON.stringify({ 'guided-01': { ...emptyProgress(), tried: true } }),
  );
  const original = [...storage.data];
  let writes = 0;
  const failing = {
    ...storage,
    setItem(k: string, v: string) {
      if (++writes === 2) throw Error('quota');
      storage.setItem(k, v);
    },
  };
  assert.throws(
    () => restoreBackup(failing, workspaceBackup(progress, [], organisation)),
    /Existing browser data was restored/,
  );
  assert.deepEqual([...storage.data], original);
  const result = restoreBackup(storage, workspaceBackup(progress, [], organisation));
  assert.equal(result['guided-01'].tried, true);
  assert.equal(result['business-19'].saved, true);
  assert.deepEqual(readWorkspace(storage), organisation);
});
