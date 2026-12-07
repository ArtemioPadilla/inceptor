export function parseArgs(argv: string[]): { directions: string[]; seeds: number; out: string };
export function createRunDirectory(parent: string): string;
export function reviewProblems(
  report: unknown[],
  options: {
    pages: string[];
    viewports: { width: number; height: number }[];
    themes: string[];
  },
): string[];
