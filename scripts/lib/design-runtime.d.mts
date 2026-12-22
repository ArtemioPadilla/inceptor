/** Type declarations for design-runtime.mjs — consumed by tsc and astro check. */
import type { DesignFinding } from './design-lint.mjs';

export interface RuntimeSample {
  /** Origin of the reviewed site: requests to any other are third party. */
  origin: string;
  consoleErrors: string[];
  requests: { url: string; status?: number; failure?: string }[];
  brokenImages: string[];
  /** One per WebGL scene on the page. `found`: a canvas appeared and drew a frame. */
  scenes: ({ found: false } | { found: true; diffShare: number; colors: number })[];
  /** Whether the review browser can do WebGL at all. */
  webgl: boolean;
}
export const DEFAULT_ALLOWED_HOSTS: string[];
export const CANVAS_MIN_DIFF_SHARE: number;
export const CANVAS_MIN_COLORS: number;
export function canvasStats(data: ArrayLike<number>): { diffShare: number; colors: number };
export function lintRuntime(
  sample: RuntimeSample,
  options?: { allowHosts?: string[] },
): { metrics: { scenes: number; requests: number }; findings: DesignFinding[] };
export const SCROLL_MIN_MOMENTS: number;
/** `stops`: at each of five scroll points, the progress of every scroll-linked animation. */
export function lintScroll(sample: {
  supported: boolean;
  overflowX: number;
  scenes: { stops: number[][]; still?: boolean }[];
}): { metrics: { scenes: number }; findings: DesignFinding[] };
export function readStamp(
  now?: Date,
  cwd?: string,
): { commit: string | null; dirty: boolean | null; createdAt: string };
