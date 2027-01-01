import { allActivities } from '../content';
import { starts, journeys } from '../content/starts';
import { workflows } from '../content/workflows';

const ignored = new Set([
  'a',
  'an',
  'the',
  'to',
  'my',
  'for',
  'with',
  'i',
  'need',
  'want',
  'help',
  'me',
  'of',
  'in',
  'on',
  'and',
  'from',
]);

/** Everyday words mapped to the words this site uses for the same kind of work. */
const alternatives: Record<string, string[]> = {
  summarise: ['summary', 'brief'],
  summary: ['summarise', 'brief'],
  recap: ['summarise'],
  translate: ['improve', 'adapt'],
  proofread: ['improve'],
  rewrite: ['improve'],
  edit: ['improve'],
  polish: ['improve'],
  grammar: ['improve'],
  reminder: ['follow'],
  chase: ['follow'],
  nudge: ['follow'],
  message: ['email'],
  mail: ['email'],
  letter: ['email'],
  linkedin: ['email'],
  complaint: ['reply', 'escalate'],
  customer: ['reply', 'stakeholder'],
  client: ['reply', 'stakeholder'],
  job: ['role', 'recruitment', 'interview'],
  description: ['role'],
  candidate: ['interview', 'recruitment'],
  hiring: ['recruitment', 'interview'],
  powerpoint: ['presentation', 'slides'],
  ppt: ['presentation', 'slides'],
  deck: ['presentation', 'slides'],
  excel: ['spreadsheet'],
  vlookup: ['spreadsheet'],
  pivot: ['spreadsheet'],
  formula: ['spreadsheet'],
  chart: ['spreadsheet', 'presentation'],
  graph: ['spreadsheet', 'presentation'],
  monthly: ['weekly', 'performance'],
  sales: ['performance'],
  kpi: ['performance'],
  brainstorm: ['improvement', 'options'],
  ideas: ['improvement', 'options'],
  feedback: ['review'],
  calendar: ['meeting'],
  schedule: ['meeting'],
  transcript: ['notes', 'meeting'],
  priorities: ['actions', 'handover'],
  prioritise: ['actions', 'handover'],
  todo: ['actions', 'handover'],
  pdf: ['document'],
  doc: ['document'],
  contract: ['policy', 'document'],
};

/** Reduce a word so that plurals, verb endings and US spellings compare as equal. */
export function stem(word: string) {
  const british = word.replace(/iz(e|es|ed|er|ing|ation)$/, 'is$1').replace(/ies$/, 'y');
  const short = british.replace(/(ing|ed|es|s|e)$/, '');
  return short.length >= 3 ? short : british;
}

const split = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
export const queryWords = (query: string) => split(query).filter((word) => !ignored.has(word));

const alternativeStems = new Map(
  Object.entries(alternatives).map(([word, others]) => [stem(word), others.map(stem)]),
);

function matches(wanted: string, words: string[]) {
  return words.some((word) => word === wanted || (wanted.length >= 4 && word.startsWith(wanted)));
}

/** An exact word scores 2 and an alternative scores 1. */
function score(query: string[], text: string) {
  const words = split(text).map(stem);
  let points = 0,
    found = 0;
  for (const word of query) {
    const wanted = stem(word);
    const direct = matches(wanted, words);
    if (direct || alternativeStems.get(wanted)?.some((other) => matches(other, words))) {
      points += direct ? 2 : 1;
      found++;
    }
  }
  return { points, complete: query.length > 0 && found === query.length };
}

const startText = (start: (typeof starts)[number]) =>
  start.title + ' ' + journeys.find((journey) => journey.query === start.query)!.title;

function rank<T>(
  items: readonly T[],
  text: (item: T) => string,
  query: string[],
  limit: number,
  completeOnly = false,
) {
  return items
    .map((item) => ({ item, ...score(query, text(item)) }))
    .filter((result) => (completeOnly ? result.complete : result.points > 0))
    .sort((a, b) => b.points - a.points)
    .slice(0, limit)
    .map((result) => result.item);
}

/** Quick templates that cover every word of the search. */
export const findStarts = (query: string) => rank(starts, startText, queryWords(query), 5, true);

/** True when two words differ by one typed letter, including two swapped letters. */
function oneTypoApart(a: string, b: string) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const restA = a.slice(i),
    restB = b.slice(i);
  return (
    restA.slice(1) === restB.slice(1) ||
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
  );
}

let vocabulary: string[] | undefined;
export function correctSpelling(query: string) {
  vocabulary ??= [
    ...new Set([
      ...Object.keys(alternatives),
      ...starts.flatMap((start) => split(startText(start))),
      ...workflows.flatMap((workflow) => split(workflow.title)),
      ...allActivities.flatMap((activity) => split(activity.title)),
    ]),
  ].filter((word) => word.length >= 4);
  return queryWords(query)
    .map((word) => {
      if (word.length < 4 || matches(stem(word), vocabulary!.map(stem))) return word;
      return vocabulary!.find((known) => oneTypoApart(word, known)) || word;
    })
    .join(' ');
}

/** Nearest results, used only when an ordinary search finds nothing. */
export function closestMatches(query: string) {
  const corrected = correctSpelling(query);
  const words = queryWords(corrected);
  return {
    corrected: corrected === queryWords(query).join(' ') ? '' : corrected,
    starts: rank(starts, startText, words, 5),
    workflows: rank(workflows, (workflow) => workflow.title + ' ' + workflow.summary, words, 3),
    activities: rank(allActivities, (activity) => activity.title + ' ' + activity.summary, words, 3),
  };
}
