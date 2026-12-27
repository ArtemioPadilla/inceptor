/** Type declarations for ci-alert.mjs — consumed by tsc and astro check. */
export const LABEL: string;
export function run(env: Record<string, string | undefined>, gh: (args: string[]) => string): void;
