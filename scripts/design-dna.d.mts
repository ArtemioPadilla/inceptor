/** Type declarations for design-dna.mjs — consumed by tsc and astro check. */
import type { AxisName, Direction, Pairing } from './lib/design-catalog.mjs';

export type { AxisName, Direction, Pairing };
export const DIRECTIONS: Record<string, Direction>;
export const PAIRINGS: Record<string, Pairing>;
export const CLONES: {
  system: string;
  fingerprint: string;
  pairing: string[];
  hue: [number, number];
  shape: string[];
}[];
/** The design system a DNA would read as a copy of, or null. */
export function cloneOf(dna: Pick<Dna, 'axes' | 'hue'>): string | null;

export interface AxisValue {
  summary: string;
  [key: string]: unknown;
}
export const AXES: Record<Exclude<AxisName, 'pairing'>, Record<string, AxisValue>>;
export const AXIS_NAMES: AxisName[];

export interface Dna {
  version: 1;
  direction: string;
  seed: string | null;
  /** Brand hue, OKLCH degrees. */
  hue: number;
  hueSource: 'accent' | 'direction';
  look: Direction['look'];
  axes: Record<AxisName, string>;
}
export interface ResolveOptions {
  direction: string;
  seed?: string | null;
  set?: Partial<Record<AxisName, string>>;
  accentHue?: number | null;
}
export function hash(text: string): number;
export function resolveDna(options: ResolveOptions): Dna;
export function dnaDistance(a: Dna, b: Dna): number;
export function dealDna(options: ResolveOptions & { avoid?: Dna[]; candidates?: number }): Dna;
export function dealOptions(options: {
  directions: string[];
  seed?: string;
  count?: number;
  avoid?: Dna[];
  candidates?: number;
  accentHue?: number | null;
  set?: Partial<Record<AxisName, string>>;
}): Dna[];

export interface ThemedValue {
  light: string;
  dark: string;
}
export function luminance(value: string): number;
export function contrast(x: string, y: string): number;
export function neutralTokens(mode: string, hue: number): Record<string, ThemedValue>;
export function harmonyTokens(mode: string, hue: number): Record<string, ThemedValue>;
export function primaryTokens(hue: number): Record<string, ThemedValue>;
export interface ContrastRow {
  pair: string;
  theme: 'light' | 'dark';
  ratio: number;
  ok: boolean;
}
export function dnaContrastReport(dna: Dna): ContrastRow[];
/** Contrast of `fg` on `surface` painted at `alpha` over a black or white backdrop. */
export function contrastOver(
  fg: string,
  surface: string,
  alpha: number,
  backdrop: 'black' | 'white',
): number;
/** Opacity (0–1) of the `.glass` surface: computed for glass DNAs, 1 otherwise. */
export function glassOpacity(dna: Dna): number;
/** Page background per theme as `#rrggbb`: the browser toolbar colour. */
export function themeColors(dna: Dna): { light: string; dark: string };
/** The `theme-color` meta tag for a DNA (data-light / data-dark drive the switch). */
export function themeColorMeta(dna: Dna): string;
/** A damped spring as a CSS `linear()` easing and its settle duration in ms. */
export function springEasing(spring: { stiffness: number; dampingRatio: number; mass?: number }): {
  duration: number;
  ease: string;
};

export interface MotionRoles {
  press: number;
  tooltip: number;
  menu: number;
  dialog: number;
  exit: number;
  ease: { enter: string; out: string; inOut: string; drawer: string };
}
export const MOTION_ROLES: Record<
  string,
  { press: number; tooltip: number; menu: number; dialog: number }
>;
export const MOTION_EASE: { out: string; inOut: string; drawer: string };
export function motionRoles(key: string): MotionRoles;
export const SURFACE_TIERS: string[];
export function tileTokens(dna: Dna): {
  background: string;
  foreground: string;
  muted: string;
  border: string;
  primary: string;
  primaryForeground: string;
  radius: string;
  shadow: string;
  display: string;
  text: string;
  displayPackage: string;
};
export const STATE_LAYERS: Record<string, number>;
export interface TypeRole {
  fontFamily: string;
  fontSize: string;
  step: string;
  lineHeight: number;
  letterSpacing: string;
  fontWeight: number;
}
export function typeRoles(
  dna: Dna,
): Record<'display' | 'headline' | 'title' | 'body' | 'label', TypeRole>;
export const BLOCK_START: string;
export const BLOCK_END: string;
export function typeSteps(scale: string): Record<string, string>;
export function fontStack(font: Pairing['display']): string;
export function dnaFontPackages(dna: Dna): string[];
export function dnaBlock(dna: Dna, options?: { faces?: string }): string;
export function applyDnaBlock(css: string, block: string): string;
export function pairingFaces(dna: Dna, nodeModules: string): { faces: string; missing: boolean };

export const DESIGN_MD_SECTIONS: string[];
export function designTokens(dna: Dna): Record<string, unknown>;
/** The DNA as W3C Design Tokens (DTCG 2025.10). */
export function dtcgTokens(dna: Dna): Record<string, unknown>;
export function designMd(dna: Dna, options: { name: string }): string;
export function sectionOf(md: string, heading: string): string | null;

/** A registry row: the DNA of a project, with its name, date and own idea when recorded. */
export type RegistryRow = Dna & { name?: string; date?: string; idea?: string };
export function readDnas(paths: string[]): RegistryRow[];
export function pastIdeas<T extends { idea?: string }>(rows: T[], limit?: number): T[];
export function writeDna(options: { root: string; dna: Dna; name: string; nodeModules?: string }): {
  fonts: string[];
  toInstall: string[];
  missingFaces: boolean;
};
export function directionsDoc(): string;
export function specimenHtml(
  dnas: Dna[],
  options?: { title?: string; nodeModules?: string; theme?: 'light' | 'dark' },
): string;
export const DESTRUCTIVE_HUE: number;
export const DESTRUCTIVE_GAP: number;
export function nearDestructive(hue: number): boolean;
export function glassAlpha(dna: Dna): { light: number; dark: number };
export function clearGlassAlpha(dna: Dna): { light: number; dark: number };
export function contrastOverColor(fg: string, surface: string, alpha: number, backdrop: string): number;
