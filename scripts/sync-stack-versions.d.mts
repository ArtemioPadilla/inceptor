/** Type declarations for sync-stack-versions.mjs — consumed by tsc and astro check. */
export type StackPackageJson = {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  scripts?: Record<string, string>;
  engines?: { node?: string };
};

export const START: string;
export const END: string;
export const TARGETS: string[];
export const ROLES: Record<string, string>;

export function missingRoles(pkg: StackPackageJson): string[];
export function renderStackBlock(pkg: StackPackageJson): string;
export function maskVersions(block: string): string;
export function extractBlock(text: string): string | null;
export function versionDrift(pkg: StackPackageJson, block: string): string[];
export function applyBlock(text: string, block: string): string | null;
export function run(opts?: {
  check?: boolean;
  root?: string;
  log?: (msg: string) => void;
  error?: (msg: string) => void;
}): number;
