/** Type declarations for design-slop.mjs (CLI) — consumed by tsc and astro check. */
import type { SlopFinding } from './lib/design-slop.mjs';
export function listFiles(paths: string[]): string[];
export function parseArgs(argv: string[]): {
  paths: string[];
  strict: boolean;
  json: boolean;
  help?: boolean;
};
export function scanPaths(paths: string[], cwd?: string): SlopFinding[];
