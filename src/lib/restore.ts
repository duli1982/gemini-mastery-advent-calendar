import { readCampaign, mergeCampaign, adventKey } from './advent';
import { readLearning, mergeLearning, learningKey } from './learning';
import { readWorkspaceBackup, readTemplates, mergeTemplates, templatesKey, templatesText } from './templates';
import { readWorkspace, mergeWorkspace, workspaceKey } from './workspace';
import { readProgress, mergeProgress, progressKey } from './core';
/** Validate the entire import, then roll back all written keys if persistence fails. */
export function restoreBackup(storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>, text: string) {
  const incoming = readWorkspaceBackup(text),
    current = readProgress(storage);
  if (current.warning)
    throw Error('Existing progress could not be read reliably. Export or recover it before importing.');
  const progress = mergeProgress(current.progress, incoming.progress);
  const templates = mergeTemplates(readTemplates(storage), incoming.templates),
    organisation = mergeWorkspace(readWorkspace(storage), incoming.organisation);
  const learning = mergeLearning(readLearning(storage), incoming.learning);
  const campaign2027 = mergeCampaign(readCampaign(storage), incoming.campaign2027);
  const entries: [string, string][] = [
    [adventKey, JSON.stringify(campaign2027)],
    [learningKey, JSON.stringify(learning)],
    [templatesKey, templatesText(storage, templates)],
    [workspaceKey, JSON.stringify(organisation)],
    ...(['business', 'guided'] as const).map(
      (track) =>
        [
          progressKey(track),
          JSON.stringify(
            Object.fromEntries(Object.entries(progress).filter(([id]) => id.startsWith(track + '-'))),
          ),
        ] as [string, string],
    ),
  ];
  const previous = entries.map(([key]) => [key, storage.getItem(key)] as const);
  let written = 0;
  try {
    for (const [key, value] of entries) {
      storage.setItem(key, value);
      written++;
    }
  } catch {
    let rollbackFailed = false;
    for (let i = written - 1; i >= 0; i--) {
      const [key, value] = previous[i];
      try {
        if (value === null) storage.removeItem(key);
        else storage.setItem(key, value);
      } catch {
        rollbackFailed = true;
      }
    }
    throw Error(
      rollbackFailed
        ? 'Import stopped. Browser storage failed during recovery. Keep your backup and check your saved items before continuing.'
        : 'Import could not be saved. Existing browser data was restored.',
    );
  }
  return progress;
}
