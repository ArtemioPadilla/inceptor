/** Type declarations for design-slop.mjs — consumed by tsc and astro check. */
export type SlopRule =
  | 'raw-color'
  | 'palette-color'
  | 'ai-gradient'
  | 'default-font'
  | 'remote-font'
  | 'eyebrow-everywhere'
  | 'glass-contrast'
  | 'glass-everywhere'
  | 'emoji-icon'
  | 'placeholder-copy'
  | 'slop-copy';
export interface SlopFinding {
  file: string;
  line: number;
  rule: SlopRule;
  severity: 'error' | 'warn';
  message: string;
  match: string;
}
export const SEVERITY: { error: 'error'; warn: 'warn' };
export const DEFAULT_FONTS: string[];
export const SLOP_PHRASES: string[];
export const RULES: Record<SlopRule, { severity: 'error' | 'warn'; why: string; fix: string }>;
export function scanSource(file: string, text: string): SlopFinding[];
export function summarize(findings: SlopFinding[]): {
  errors: number;
  warnings: number;
  byRule: Partial<Record<SlopRule, number>>;
};
export function formatSlopReport(findings: SlopFinding[]): string;
