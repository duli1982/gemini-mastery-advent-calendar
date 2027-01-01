import { recipeIds } from '../content/automationIds';
export const learningKey = 'smarter-work:learning:v1';
export const draftFields = [
  'title',
  'task',
  'department',
  'tools',
  'inputs',
  'steps',
  'checks',
  'fallback',
  'sources',
  'testNotes',
] as const;
export type DraftFields = Record<(typeof draftFields)[number], string>;
export interface ContributionDraft extends DraftFields {
  id: string;
  updatedAt: string;
}
export interface LearningState {
  savedRecipes: string[];
  drafts: ContributionDraft[];
}
export const emptyDraft = (): DraftFields =>
  Object.fromEntries(draftFields.map((k) => [k, ''])) as DraftFields;
export const emptyLearning = (): LearningState => ({ savedRecipes: [], drafts: [] });
export function validateLearning(value: unknown): LearningState {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Invalid learning backup.');
  const d = value as Record<string, unknown>;
  if (
    !Array.isArray(d.savedRecipes) ||
    d.savedRecipes.length > recipeIds.length ||
    d.savedRecipes.some((id) => !recipeIds.includes(id)) ||
    new Set(d.savedRecipes).size !== d.savedRecipes.length ||
    !Array.isArray(d.drafts) ||
    d.drafts.length > 20
  )
    throw Error('Invalid recipe saves or contribution drafts.');
  const seen = new Set<string>();
  const drafts = d.drafts.map((draft) => {
    if (
      !draft ||
      typeof draft !== 'object' ||
      typeof draft.id !== 'string' ||
      !/^contribution-[a-zA-Z0-9-]+$/.test(draft.id) ||
      seen.has(draft.id) ||
      typeof draft.updatedAt !== 'string' ||
      !Number.isFinite(Date.parse(draft.updatedAt))
    )
      throw Error('Invalid contribution draft.');
    seen.add(draft.id);
    const fields = Object.fromEntries(
      draftFields.map((k) => {
        const v = draft[k];
        if (typeof v !== 'string' || v.length > (k === 'title' ? 150 : 2000))
          throw Error('Contribution fields are too long or invalid.');
        return [k, v];
      }),
    ) as DraftFields;
    return { ...fields, id: draft.id, updatedAt: draft.updatedAt };
  });
  return { savedRecipes: [...d.savedRecipes], drafts };
}
export function readLearning(storage: Pick<Storage, 'getItem'>) {
  const raw = storage.getItem(learningKey);
  return raw ? validateLearning(JSON.parse(raw)) : emptyLearning();
}
export function writeLearning(storage: Pick<Storage, 'setItem'>, data: LearningState) {
  storage.setItem(learningKey, JSON.stringify(validateLearning(data)));
}
export function mergeLearning(a: LearningState, b: LearningState) {
  const drafts = new Map(a.drafts.map((d) => [d.id, d]));
  for (const d of b.drafts)
    if (!drafts.has(d.id) || Date.parse(d.updatedAt) > Date.parse(drafts.get(d.id)!.updatedAt))
      drafts.set(d.id, d);
  return validateLearning({
    savedRecipes: [...new Set([...a.savedRecipes, ...b.savedRecipes])],
    drafts: [...drafts.values()],
  });
}
export const contributionText = (d: DraftFields) =>
  [
    'LOCAL CONTRIBUTION DRAFT — NOT SUBMITTED OR EDITORIALLY APPROVED',
    ...draftFields.map((k) => k.toUpperCase() + '\n' + (d[k].trim() || '[To complete]')),
    'Editorial review must confirm sources, practical checks, tenant test evidence and permission before publication.',
  ].join('\n\n');
