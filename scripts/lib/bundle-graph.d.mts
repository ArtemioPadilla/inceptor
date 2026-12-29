/** Type declarations for bundle-graph.mjs — consumed by tsc and astro check. */
export interface PageMeasurement {
  route: string;
  file: string;
  jsGz: number;
  cssGz: number;
  totalGz: number;
  withLazyGz: number;
  chunks: { name: string; gz: number }[];
}
export interface BudgetGroup {
  pages: string[];
  maxStaticJsGzKb: number;
  maxTotalGzKb?: number;
  /** A chunk-name fragment, or a list of them; the gate warns when a page's largest chunk matches none. */
  dominantChunk?: string | string[];
  overrides?: Record<string, number>;
}
export interface Budgets {
  groups: Record<string, BudgetGroup>;
  /** Limits for chunks fetched on demand, keyed by chunk name (`<name>.*.js`). */
  lazyChunks?: Record<string, { maxGzKb: number }>;
}
export function measureLazyChunk(dist: string, name: string): { files: number; gz: number };
export function routeOf(file: string): string;
export function listPages(dist: string): { route: string; file: string }[];
export function directEntries(html: string): string[];
export function chunkGraph(
  dist: string,
  entries: string[],
  opts?: { withDynamic?: boolean },
): Set<string>;
export function measurePage(dist: string, file: string): PageMeasurement;
export function groupsFor(route: string, budgets: Budgets): string[];
export function groupFor(route: string, budgets: Budgets): string | undefined;
export function budgetFor(group: BudgetGroup, route: string): number;
export function evaluate(
  measurements: PageMeasurement[],
  budgets: Budgets,
): { failures: string[]; warnings: string[] };
