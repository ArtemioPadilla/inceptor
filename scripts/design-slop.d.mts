/** Type declarations for design-slop.mjs (CLI) — consumed by tsc and astro check. */
import type { SlopConfig, SlopFinding } from './lib/design-slop.mjs';
export function listFiles(paths: string[]): string[];
export function parseArgs(argv: string[]): {
  paths: string[];
  strict: boolean;
  json: boolean;
  config: string;
  configGiven?: boolean;
  help?: boolean;
};
export function readConfig(path: string, options?: { required?: boolean }): SlopConfig;
export function scanPaths(paths: string[], cwd?: string, config?: SlopConfig): SlopFinding[];
