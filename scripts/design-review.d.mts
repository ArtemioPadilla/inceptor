/** Type declarations for design-review.mjs — consumed by tsc and astro check. */
export interface DesignReviewOptions {
  base: string;
  pages: string[];
  viewports: { width: number; height: number }[];
  themes: ('light' | 'dark')[];
  touchTarget: number;
  out: string;
  states: boolean;
  motion: boolean;
  hover: boolean;
  narrow: boolean;
  runtime: boolean;
  scroll: boolean;
  allowHosts: string[];
  strict: boolean;
}
export function parseArgs(argv: string[]): DesignReviewOptions;
export function slugForPath(path: string): string;
