export interface MergedPull {
  title: string;
  body: string | null;
  merged_at: string | null;
}
export const KEYS: string[];
export function bugLines(text: string | null): string[][];
export function countChecks(
  pulls: MergedPull[],
  limit?: number,
): { bugs: number; rows: { check: string; bugs: number }[] };
