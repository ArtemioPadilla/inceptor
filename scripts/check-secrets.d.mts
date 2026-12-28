/** Type declarations for check-secrets.mjs — consumed by tsc and astro check. */
export function scan(path: string, text: string): { path: string; line: number; rule: string }[];
