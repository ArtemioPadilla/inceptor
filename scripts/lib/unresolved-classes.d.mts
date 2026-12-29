/** Type declarations for unresolved-classes.mjs — consumed by tsc and astro check. */
export function classTokens(file: string, text: string): { name: string; line: number }[];
export function cssClasses(css: string): Set<string>;
