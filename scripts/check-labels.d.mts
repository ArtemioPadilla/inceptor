/** Type declarations for check-labels.mjs — consumed by tsc and astro check. */
export interface Label {
  name: string;
  color: string;
  description: string;
}
export const LABELS: Label[];
export function missingLabels(existing: string[]): Label[];
