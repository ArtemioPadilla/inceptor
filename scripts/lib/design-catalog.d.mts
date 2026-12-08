/** Type declarations for design-catalog.mjs — consumed by tsc and astro check. */
export type FontKind = 'sans' | 'serif' | 'mono';
export interface CatalogFont {
  /** npm package, e.g. `@fontsource-variable/fraunces`. */
  pkg: string;
  /** Family name as designers say it, e.g. `Fraunces`. */
  family: string;
  /** Family name the Fontsource CSS registers, e.g. `Fraunces Variable`. */
  cssFamily: string;
  /** Latin woff2 file under the package's `files/`, for metric-matched fallbacks. */
  file: string;
  kind: FontKind;
}
export interface Pairing {
  summary: string;
  display: CatalogFont;
  text: CatalogFont;
  mono: CatalogFont;
  note?: string;
}
export type AxisName =
  | 'pairing'
  | 'scale'
  | 'shape'
  | 'depth'
  | 'density'
  | 'motion'
  | 'neutral'
  | 'texture'
  | 'harmony'
  | 'hero'
  | 'composition';
export interface Direction {
  name: string;
  /** Id in the research taxonomy (D1…D22). */
  research: string;
  summary: string;
  suits: string;
  avoidFor: string;
  /** Starting landing look (scripts/looks.mjs). */
  look: 'editorial' | 'bold' | 'product';
  /** Brand hues (OKLCH degrees) that suit it, canonical first. */
  hues: number[];
  /** Values the direction allows per axis, canonical first. */
  axes: Record<AxisName, string[]>;
  do: string[];
  dont: string[];
}
export const PAIRINGS: Record<string, Pairing>;
export const DIRECTIONS: Record<string, Direction>;
export const CLONES: {
  system: string;
  fingerprint: string;
  pairing: string[];
  hue: [number, number];
  shape: string[];
}[];
export const CLONE_NOTES: [system: string, fingerprint: string][];
