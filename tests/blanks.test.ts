import test from 'node:test';
import assert from 'node:assert/strict';
import { fillBlanks, findBlanks, materialBlanks, sortBlanks } from '../src/lib/blanks';
import { departmentVariants } from '../src/content/work';
import { qualityChecks } from '../src/content/quality';
import { workflows } from '../src/content/workflows';
import { advent2027 } from '../src/content/advent2027';
import { allActivities } from '../src/content';
import { starts, taskActivity } from '../src/content/starts';
import { findStarts } from '../src/lib/search';

test('blanks are listed once, in order', () => {
  assert.deepEqual(findBlanks('To [recipient] about [topic]. Thank [recipient].'), ['recipient', 'topic']);
  assert.deepEqual(findBlanks('No blanks, a[1] and [] stay.'), []);
});

test('filled blanks are replaced everywhere and empty ones keep their brackets', () => {
  const prompt = 'To [recipient] about [topic]. Thank [recipient].';
  assert.equal(fillBlanks(prompt, { recipient: ' Ana ', topic: ' ' }), 'To Ana about [topic]. Thank Ana.');
  assert.equal(fillBlanks(prompt, { recipient: '$& $1' }), 'To $& $1 about [topic]. Thank $& $1.');
});

test('everyday requests now have a template of their own', () => {
  for (const [query, id] of [
    ['summarise a document', 'summarise'],
    ['translate', 'translate'],
    ['translate email', 'translate'],
    ['job description', 'job-description'],
    ['complaint', 'complaint'],
    ['formula', 'formula'],
    ['monthly report', 'report'],
    ['plan my week', 'priorities'],
    ['brainstorm', 'ideas'],
  ])
    assert.equal(findStarts(query)[0]?.id, id, query);
});

test('every quick template opens with a unique id and complete guidance', () => {
  assert.equal(new Set(starts.map((start) => start.id)).size, starts.length);
  for (const start of starts) {
    const source = allActivities.find((a) => a.track === 'business' && a.day === start.day)!;
    const { title, work } = taskActivity(source, start.id);
    assert.equal(title, start.title);
    for (const list of [work.inputs, work.steps, work.checks]) assert.ok(list.length, start.id);
    assert.ok(work.prompt && work.template && work.appUrl.startsWith('https://'), start.id);
  }
});

test('documents are attached and short details are typed', () => {
  assert.deepEqual(sortBlanks('From [checked table] for [audience], using [my own blank].'), {
    details: ['audience', 'my own blank'],
    materials: ['checked table'],
  });
});

test('every listed document is still used by a prompt', () => {
  const prompts = [
    ...workflows.flatMap((w) => [w.quickPrompt, ...w.steps.map((step) => step.prompt)]),
    ...allActivities.map((a) => a.work.prompt),
    ...Object.values(departmentVariants).map((v) => v.prompt),
    ...qualityChecks.map((q) => q.prompt),
    ...advent2027.map((a) => a.workPrompt),
  ];
  const used = new Set(prompts.flatMap(findBlanks));
  assert.deepEqual(
    [...materialBlanks].filter((blank) => !used.has(blank)),
    [],
  );
});
