/** Type declarations for live-announcements.mjs — consumed by tsc and astro check. */
export interface Announcement {
  at: number;
  doc?: string;
  politeness: 'polite' | 'assertive';
  region: string;
  regionKey?: number;
  text: string;
  inserted?: boolean;
  hidden?: boolean;
}
export interface AnnouncementViolation {
  kind: 'repeat' | 'two-regions' | 'assertive-non-error';
  text: string;
  regions: string[];
  message: string;
}
export const DOUBLE_ANNOUNCEMENT_WINDOW_MS: number;
export function installLiveRegionObserver(win?: Window): {
  log: Announcement[];
  disconnect: () => void;
};
export function normalizeAnnouncement(text: unknown): string;
export function isErrorText(text: unknown): boolean;
export function classifyAnnouncements(
  entries: Announcement[],
  options?: { windowMs?: number },
): AnnouncementViolation[];
export function announcementsMatching(
  entries: Announcement[],
  pattern: RegExp,
  filter?: { politeness?: string; doc?: string; hidden?: boolean },
): Announcement[];
