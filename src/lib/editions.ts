/** Campaign configuration is independent of platform identity and storage schema. */
export const platformYear = 2027;
export const legacyEdition = 2026;
export const editions = {
  2026: { year: 2026, title: '24 Days of Smarter Work', published: true },
  2027: { year: 2027, title: 'Smarter Work 2027', published: true },
} as const;
export type EditionId = keyof typeof editions;
export const campaignUnlock = (year: EditionId, day: number) => new Date(year, 11, day);
export const campaignAvailable = (year: EditionId, day: number, now = new Date(), review = false) =>
  Number.isInteger(day) && day >= 1 && day <= 24 && (review || now >= campaignUnlock(year, day));
export const editionStorageKey = (year: EditionId, track: string) => `smarter-work:${year}:${track}`;
