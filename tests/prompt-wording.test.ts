import test from 'node:test';
import assert from 'node:assert/strict';
import { allActivities } from '../src/content';
import { advent2027 } from '../src/content/advent2027';
import { automationRecipes, recipeText } from '../src/content/automation';
import { starts, taskActivity } from '../src/content/starts';
import { workflows } from '../src/content/workflows';
import { findBlanks, sortBlanks } from '../src/lib/blanks';

const startWork = (id: string) => {
  const { day } = starts.find((start) => start.id === id)!;
  return taskActivity(
    allActivities.find((a) => a.track === 'business' && a.day === day)!,
    id,
  ).work;
};
const recipe = (id: string) => automationRecipes.find((item) => item.id === id)!;

test('2027 work prompts name the Google app and add no blanks of their own', () => {
  for (const a of advent2027) {
    assert.doesNotMatch(a.workPrompt, /fictional practice details|approved application/, a.id);
    assert.deepEqual(findBlanks(a.workPrompt), findBlanks(a.prompt), a.id);
    for (const app of ['Docs', 'Sheets', 'Slides', 'Chat'])
      if (a.tools.includes(app)) assert.ok(a.workPrompt.includes('Google ' + app), `${a.id} ${app}`);
  }
});

test('the 2027 exception exercise asks for one row per request, not flow settings', () => {
  const { prompt } = advent2027.find((a) => a.day === 15)!;
  assert.match(prompt, /one row per request/);
  assert.match(prompt, /COMPLETE or NEEDS_REVIEW/);
  assert.doesNotMatch(prompt, /branch/i);
});

test('quick workflow prompts read as full sentences', () => {
  for (const w of workflows) {
    assert.ok(w.quickPrompt.includes(`help me create ${w.deliverable}. `), w.id);
    assert.doesNotMatch(w.quickPrompt, /\.\./, w.id);
  }
});

test('invoice exceptions stay on one row per record', () => {
  const { steps } = workflows.find((w) => w.id === 'invoice-review')!;
  assert.match(steps[1].prompt, /one table with one row per invoice record/);
});

test('quick templates use only supplied facts, except where new ideas are the point', () => {
  for (const start of starts.filter((item) => item.prompt)) {
    const { prompt } = startWork(start.id);
    const grounded = prompt.match(/Use only (my )?supplied/g)?.length || 0;
    assert.equal(grounded, ['formula', 'ideas'].includes(start.id) ? 0 : 1, start.id);
    assert.match(prompt, /Flag missing facts|Do not invent/, start.id);
  }
});

test('ideas come back in the same columns as the output template', () => {
  const { prompt, template } = startWork('ideas');
  assert.ok(prompt.includes(template.split('\t').join(' | ')));
});

test('recipe prompts suit the Studio step that uses them', () => {
  assert.match(recipe('missing-information').prompt, /absent, or do any dates conflict\?/);
  assert.match(recipe('missing-information').steps[0], /conflict/);
  for (const label of ['REQUESTER', 'AUDIENCE', 'DELIVERABLE', 'DEADLINE', 'NOTES'])
    assert.match(recipe('request-brief').prompt, new RegExp(`\\n${label}: `));
  for (const label of ['CATEGORY', 'EVIDENCE', 'REASON'])
    assert.match(recipe('request-category').prompt, new RegExp(`\\n${label}: `));
});

test('recipes without an Ask Gemini prompt say so, on screen and in the download', () => {
  assert.deepEqual(
    automationRecipes.filter((item) => item.setupOnly).map((item) => item.id),
    ['inbox-recap', 'report-reminder', 'document-review', 'knowledge-change'],
  );
  for (const item of automationRecipes)
    assert.equal(recipeText(item).includes('not a prompt for an Ask Gemini step'), !!item.setupOnly, item.id);
});

test('documents in 2027 prompts are attached, not typed into a small box', () => {
  const typed = new Set(advent2027.flatMap((a) => sortBlanks(a.workPrompt).details));
  for (const blank of [
    'approved procedure',
    'checked metrics',
    'table and formulas',
    'verified data',
    'notes',
  ])
    assert.ok(!typed.has(blank), blank);
  assert.deepEqual(sortBlanks('About [topic] with [context] and [notes].').details, [
    'topic',
    'context',
    'notes',
  ]);
});
