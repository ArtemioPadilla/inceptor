/** Type declarations for looks.mjs — consumed by tsc and astro check. */
export interface Look {
  summary: string;
  display: { pkg: string; family?: string; file?: string; stack?: string };
  blocks: string[];
  assets: string[];
}
export const LOOKS: Record<'editorial' | 'bold' | 'product', Look>;
export function fontPackages(look: string): string[];
export function lookCss(css: string, look: string, displayFaces?: string): string;
export const HERO_KINDS: string[];
export function heroNeeds(
  look: string,
  hero: string | null,
  composition?: string,
): { blocks: string[]; assets: string[]; islands: string[]; deps: string[] };
export function landing(
  look: string,
  options: {
    name: string;
    lang: string;
    hero?: string | null;
    seed?: number;
    composition?: string;
    highlight?: boolean;
  },
): string;
export interface LookCopy {
  eyebrow: string;
  highlight: string;
  lead: string;
  primary: string;
  secondary: string;
  stepsTitle: string;
  cards: { eyebrow: string; title: string; body: string; points: string[] }[];
  levels: { code: string; name: string; detail: string }[];
  principlesTitle: string;
  principlesLead: string;
  principles: { title: string; text: string }[];
  ctaEyebrow: string;
  ctaTitle: string;
  ctaBody: string;
}
export const LOOK_COPY: Record<'en' | 'es', LookCopy>;
