export interface NextItem {
  number: number;
  title: string;
  debt: boolean;
  waits: string | null;
}
export interface Now {
  goal: string | null;
  next: NextItem[];
  problems: string[];
}
/** The `## Now` section of the roadmap: the goal, the order and what is wrong with it. */
export function parseNow(markdown: string): Now;
export interface GitHubItem {
  number: number;
  title: string;
  body?: string | null;
  state: string;
  created_at: string;
  labels: { name: string }[];
  pull_request?: unknown;
  /** What GitHub says the author is to this repository. */
  author_association?: string;
  user?: { type?: string };
}
/** What cannot move, and why. */
export function findStuck(next: NextItem[], open: GitHubItem[], today: Date): string[];
/** Files most often touched by a fix. `log` is `git log --format=%x00%s --name-only`. */
export function mostFixed(log: string): { file: string; fixes: number }[];
/** The titles of the checklist items that caught nothing in six months. */
export function quietItems(markdown: string, today: Date): string[];
/** How many sessions, counted from the last one back, found nothing. */
export function emptySessions(markdown: string): number;
/** Tests turned off for more than 14 days, from the output of `git grep`. */
export function oldFlaky(grep: string, today: Date): string[];
