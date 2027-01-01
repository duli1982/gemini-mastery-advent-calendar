import { emptyCampaign } from '../src/lib/advent';
import { emptyLearning } from '../src/lib/learning';
import { emptyWorkspace } from '../src/lib/workspace';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allActivities } from '../src/content/index';
import { filterActivities, parseRoute, backupText, emptyProgress } from '../src/lib/core';
import { campaignAvailable, editionStorageKey } from '../src/lib/editions';
import {
  buildPrompt,
  defaultOptions,
  readWorkspaceBackup,
  workspaceBackup,
  validateTemplates,
  mergeTemplates,
  readTemplates,
  writeTemplates,
  type SavedTemplate,
} from '../src/lib/templates';
test('common requests rank relevant titles first', () => {
  for (const [search, title] of [
    ['analyse data', 'Data'],
    ['invoice exception', 'Finance Exception'],
    ['prepare a meeting', 'Meeting Preparation'],
    ['create a video', 'Vids'],
    ['compare options', 'Compare'],
  ]) {
    const hits = filterActivities(
      allActivities,
      { department: '', tool: '', savedOnly: false, search },
      {},
      new Date(2027, 0, 1),
      false,
    );
    assert.ok(hits.length, search);
    assert.ok(hits[0].title.includes(title), `${search}: ${hits[0].title}`);
  }
});
test('edition configuration separates campaign dates and keys', () => {
  assert.equal(campaignAvailable(2026, 24, new Date(2027, 0, 1)), true);
  assert.equal(campaignAvailable(2027, 1, new Date(2027, 10, 30, 23, 59, 59)), false);
  assert.equal(campaignAvailable(2027, 1, new Date(2027, 11, 1)), true);
  assert.equal(campaignAvailable(2027, 24, new Date(2028, 0, 1)), true);
  assert.notEqual(editionStorageKey(2026, 'business'), editionStorageKey(2027, 'business'));
  assert.deepEqual(parseRoute('?edition=2026&track=business&day=5'), { track: 'business', day: 5 });
  assert.deepEqual(parseRoute('?edition=2027&track=business&day=5'), { track: null, day: null });
  assert.equal(parseRoute('?view=discover&q=analyse+data').q, 'analyse data');
});
const template: SavedTemplate = {
  id: 'template-test-1',
  activityId: 'business-04',
  name: 'Monthly reply',
  prompt: buildPrompt('Use permitted sources only.', defaultOptions),
  options: defaultOptions,
  updatedAt: '2026-12-29T12:00:00Z',
};
test('workspace backups preserve legacy progress and custom prompts', () => {
  const progress = { 'business-04': { ...emptyProgress(), saved: true, used: true } };
  const map = new Map<string, string>();
  const storage = {
    getItem: (k: string) => map.get(k) || null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };
  writeTemplates(storage, [template]);
  assert.deepEqual(readTemplates(storage), [template]);
  assert.deepEqual(readWorkspaceBackup(workspaceBackup(progress, [template])), {
    progress,
    templates: [template],
    organisation: emptyWorkspace(),
    learning: emptyLearning(),
    campaign2027: emptyCampaign(),
  });
  assert.deepEqual(readWorkspaceBackup(backupText(progress)), {
    progress,
    templates: [],
    organisation: emptyWorkspace(),
    learning: emptyLearning(),
    campaign2027: emptyCampaign(),
  });
  assert.deepEqual(mergeTemplates([template], [{ ...template, updatedAt: '2025-01-01' }]), [template]);
  assert.throws(() => validateTemplates([{ ...template, activityId: 'business-99' }]));
  assert.throws(() => validateTemplates([template, template]));
  assert.throws(() =>
    readWorkspaceBackup(
      JSON.stringify({
        format: 'smarter-work-workspace',
        version: 2,
        legacy: JSON.parse(backupText(progress)),
        templates: [{ ...template, options: null }],
      }),
    ),
  );
  assert.throws(() =>
    readTemplates({
      getItem() {
        throw Error('blocked');
      },
    }),
  );
});
