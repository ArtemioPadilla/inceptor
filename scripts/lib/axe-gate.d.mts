/** Type declarations for axe-gate.mjs — consumed by tsc and astro check. */
export const AXE_GATE_TAGS: string[];
export interface AxeRuleSource {
  version: string;
  getRules(tags?: string[]): { ruleId: string; tags: string[] }[];
  _audit?: { tagExclude?: string[] };
}
export function loadGateAxe(): AxeRuleSource;
export function gatedRuleIds(axe: AxeRuleSource, tags?: string[]): string[];
export function diffRuleSets(
  verified: string[],
  current: string[],
): { added: string[]; removed: string[] };
