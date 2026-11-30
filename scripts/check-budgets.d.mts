/** Type declarations for check-budgets.mjs — consumed by tsc and astro check. */
export function run(opts: {
  dist: string;
  budgetsPath: string;
  report?: boolean;
  log?: (msg: string) => void;
  error?: (msg: string) => void;
}): number;
