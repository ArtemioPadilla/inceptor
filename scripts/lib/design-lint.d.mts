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
  /** Page coordinates (target-spacing). */
  x?: number;
  y?: number;
  inline: boolean;
}
export interface DesignSample {
  url: string;
  viewport: { width: number; height: number };
  theme: 'light' | 'dark';
  overflowX: number;
  /** The outermost elements past the right edge when the page scrolls sideways. */
  overflowers?: { selector: string; width: number; right: number; hint?: string }[];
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
  /** Deepest nesting of bordered or shadowed boxes (box-nesting). */
  boxDepth?: number;
  deepestBox?: { tag: string; depth: number; text: string } | null;
  /** Text left at opacity 0 (motion-hidden). */
  hiddenText?: { tag: string; text: string }[];
  /** Surfaces with a backdrop blur (glass-budget), page coordinates; screen coordinates when pinned. */
  glass?: {
    selector: string;
    x: number;
    y: number;
    width: number;
    height: number;
    pinned: boolean;
  }[];
  /** Text cut off with no way to read it (text-clipped): the box that cuts it. */
  clipped?: { selector: string; text: string; axis: 'x' | 'y'; px: number }[];
}
/** A neighbour's layout box: `[x, y, width, height]`. */
export interface NeighbourBox {
  name: string;
  box: number[];
}
export function collectHoverTargets(limit: number): {
  targets: { id: number; name: string; pointer: boolean }[];
  skipped: number;
};
export function hoverPoint(target: number): { x: number; y: number } | null;
export function neighbourBoxes(args: { target: number; fresh: boolean }): NeighbourBox[];
export function shiftedNeighbours(
  before: NeighbourBox[],
  during: NeighbourBox[],
  after: NeighbourBox[],
): { name: string; px: number }[];
export function lintHoverSample(sample: {
  url: string;
  tried: number;
  shifts: { target: string; state: 'hover' | 'focus'; moved: { name: string; px: number }[] }[];
  unmeasured: string[];
  skipped: number;
}): { metrics: { targets: number; unmeasured: number }; findings: DesignFinding[] };
export interface MotionSample {
  url: string;
  transitions: {
    tag: string;
    name: string;
    surface: boolean;
    properties: string[];
    durationsMs: number[];
    easings: string[];
  }[];
  animations: {
    name: string;
    iterations: number | 'infinite';
    durationMs: number;
    target: string | null;
  }[];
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
  targetSpacingPx: number;
  boxDepthWarn: number;
  motionMaxMs: number;
  loopingAnimationsWarn: number;
  glassSurfacesMax: number;
  glassShareMax: number;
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
export function collectMotionSample(): MotionSample;
export function lintMotionSample(
  sample: MotionSample,
  options?: { thresholds?: Partial<DesignThresholds> },
): { metrics: { transitions: number; animations: number }; findings: DesignFinding[] };
/** The parts of an axe-core result that `lintContrast` reads. */
export interface ContrastRuleResult {
  id: string;
  nodes: { target: unknown[]; any?: { data?: unknown }[] }[];
}
export function lintContrast(results: {
  violations?: ContrastRuleResult[];
  incomplete?: ContrastRuleResult[];
}): DesignFinding[];
export type DesignResult = {
  url: string;
  viewport: { width: number; height: number };
  theme: string;
  /** A further pass: `hover` (hover and focus, desktop), `motion` (reduced motion off), `narrow` (320 px, overflow only), `runtime` (moving scenes, console, requests) or `scroll` (five scroll stops). */
  pass?: 'hover' | 'motion' | 'narrow' | 'runtime' | 'scroll';
  findings: DesignFinding[];
} & (
  | {
      metrics:
        | DesignMetrics
        | { transitions: number; animations: number }
        | { targets: number; unmeasured: number }
        | { scenes: number; requests?: number };
      screenshot?: string;
      /** Of the moving scenes (runtime pass). */
      screenshots?: string[];
      failure?: never;
    }
  | { failure: { stage: string; message: string }; screenshot?: never }
);
export function formatDesignReport(results: DesignResult[]): string;
