/** Type declarations for design-lint.mjs — consumed by tsc and astro check. */
export interface DesignTextSample {
  tag: string;
  chars: number;
  fontSize: number;
  fontFamily: string;
  fontWeight: number;
  leading: number;
  color: string;
  lineLengthCh?: number;
}
export interface DesignTargetSample {
  tag: string;
  name: string;
  width: number;
  height: number;
  inline: boolean;
}
export interface DesignSample {
  url: string;
  viewport: { width: number; height: number };
  theme: 'light' | 'dark';
  overflowX: number;
  tokens: Partial<Record<'primary' | 'radius' | 'fontDisplay' | 'fontSans' | 'spacing', string>>;
  text: DesignTextSample[];
  spacing: number[];
  radii: number[];
  /** Rounded boxes near the top-left corner of a rounded ancestor (VIS-13). */
  nested?: { tag: string; outer: number; inner: number; gap: number }[];
  shadows: string[];
  backgrounds: string[];
  targets: DesignTargetSample[];
  headings: { level: number; text: string }[];
  primaryActions: { tag: string; name: string }[];
}
/** `taste` is opinion: listed in the report, never counted or failing. */
export type DesignSeverity = 'error' | 'warn' | 'taste';
export interface DesignFinding {
  rule: string;
  severity: DesignSeverity;
  message: string;
  evidence?: unknown;
}
export interface DesignMetrics {
  fontSizes: number;
  fontFamilies: number;
  fontWeights: number;
  offGridShare: number;
  radii: number;
  shadows: number;
  textColors: number;
  backgroundColors: number;
  targets: number;
  headings: number;
  templateLikeness: number;
}
export type DesignThresholds = typeof DEFAULT_THRESHOLDS;
export const DEFAULT_THRESHOLDS: {
  fontSizesWarn: number;
  fontSizesError: number;
  fontFamiliesError: number;
  fontWeightsWarn: number;
  offGridShareWarn: number;
  gridUnitPx: number;
  radiiWarn: number;
  shadowsWarn: number;
  textColorsWarn: number;
  backgroundColorsWarn: number;
  lineLengthWarnCh: number;
  targetMinPx: number;
  touchTargetPx: number;
  phoneMaxWidth: number;
  bodyTextMinPx: number;
  textMinPx: number;
  bodyLeadingMin: number;
  primaryActionsWarn: number;
  nestedRadiusTolerancePx: number;
};
export const TEMPLATE_FINGERPRINT: {
  primaryHue: number;
  radius: string;
  fontDisplay: string;
  fontSans: string;
};
export function collectDesignSample(): DesignSample;
export function concentricRadius(outer: number, gap: number): number | null;
export function spacingUnitPx(value: string | undefined): number | null;
export function lintDesignSample(
  sample: DesignSample,
  options?: { thresholds?: Partial<DesignThresholds> },
): { metrics: DesignMetrics; findings: DesignFinding[] };
export type DesignResult = {
  url: string;
  viewport: { width: number; height: number };
  theme: string;
  findings: DesignFinding[];
} & (
  | { metrics: DesignMetrics; screenshot?: string; failure?: never }
  | { failure: { stage: string; message: string }; screenshot?: never }
);
export function formatDesignReport(results: DesignResult[]): string;
