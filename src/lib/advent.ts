import { adventIds } from '../content/adventIds';
import type { Progress, ActivityProgress } from '../types';
import { campaignAvailable } from './editions';
export const adventKey = 'smarter-work:2027:advent';
export const adventReminderKey = 'smarter-work:2027:reminders';
export const adventAvailable = (day: number, now = new Date(), review = false) =>
  campaignAvailable(2027, day, now, review);
export const adventBooksAvailable = (now = new Date(), review = false) => adventAvailable(24, now, review);
export const adventSeason = (now = new Date()) => now.getFullYear() === 2027 && now.getMonth() === 11;
/** Keep the calendar off everyday pages until the month before its first door opens. */
export const adventPromoted = (now = new Date(), review = false) => review || now >= new Date(2027, 10, 1);
export const emptyCampaign = (): Progress => ({});
export function validateCampaign(data: unknown): Progress {
  if (!data || typeof data !== 'object' || Array.isArray(data))
    throw Error('Invalid 2027 calendar progress.');
  const progress: Progress = {};
  for (const [id, value] of Object.entries(data)) {
    if (!adventIds.includes(id) || !value || typeof value !== 'object' || Array.isArray(value))
      throw Error('Invalid 2027 discovery reference.');
    const p = value as Record<string, unknown>;
    if (['opened', 'tried', 'saved', 'used'].some((k) => typeof p[k] !== 'boolean'))
      throw Error('Invalid 2027 progress flags.');
    progress[id] = {
      opened: p.opened === true,
      tried: p.tried === true,
      saved: p.saved === true,
      used: p.used === true,
    };
  }
  return progress;
}
export function readCampaign(storage: Pick<Storage, 'getItem'>) {
  const raw = storage.getItem(adventKey);
  return raw ? validateCampaign(JSON.parse(raw)) : emptyCampaign();
}
export function writeCampaign(storage: Pick<Storage, 'setItem'>, progress: Progress) {
  storage.setItem(adventKey, JSON.stringify(validateCampaign(progress)));
}
export function mergeCampaign(a: Progress, b: Progress): Progress {
  const result = { ...validateCampaign(a) };
  for (const [id, p] of Object.entries(validateCampaign(b))) {
    const old = result[id];
    result[id] = {
      opened: !!old?.opened || p.opened,
      tried: !!old?.tried || p.tried,
      saved: !!old?.saved || p.saved,
      used: !!old?.used || p.used,
    };
  }
  return result;
}
export function adventSummary(progress: Progress, now: Date, review = false) {
  const available = adventIds.filter((_, i) => adventAvailable(i + 1, now, review));
  return {
    available,
    unopened: available.filter((id) => !progress[id]?.opened),
    today: !review && adventSeason(now) && now.getDate() <= 24 ? now.getDate() : null,
  };
}
