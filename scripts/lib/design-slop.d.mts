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
  | 'slop-copy'
  | 'outline-none'
  | 'transition-all'
  | 'ease-in'
  | 'scale-from-zero'
  | 'long-transition'
  | 'layout-transition'
  | 'ungated-hover-motion'
  | 'transform-transition'
  | 'raw-duration'
  | 'raw-easing'
  | 'arrow-buttons'
  | 'dot-separators'
  | 'sparkle-icon'
  | 'taste-words'
  | 'numbered-sections'
  | 'pulse-dot'
  | 'accent-border'
  | 'made-up-stats'
  | 'scroll-reveal';
export type SlopSeverity = 'error' | 'warn' | 'taste';
export interface SlopFinding {
  file: string;
  line: number;
  rule: SlopRule;
  severity: SlopSeverity;
  message: string;
  match: string;
}
/** A project's design/slop.json: taste rules to switch off or raise to warnings. */
export interface SlopConfig {
  off?: string[];
  warn?: string[];
}
export const SEVERITY: { error: 'error'; warn: 'warn'; taste: 'taste' };
export const DEFAULT_FONTS: string[];
export const SLOP_PHRASES: string[];
export const RULES: Record<SlopRule, { severity: SlopSeverity; why: string; fix: string }>;
export function scanSource(file: string, text: string): SlopFinding[];
export function validateConfig(config: unknown): void;
export function applyConfig(findings: SlopFinding[], config?: SlopConfig): SlopFinding[];
export function summarize(findings: SlopFinding[]): {
  errors: number;
  warnings: number;
  taste: number;
  byRule: Partial<Record<SlopRule, number>>;
};
export function formatSlopReport(findings: SlopFinding[]): string;
