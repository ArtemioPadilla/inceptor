/** The steps of .claude/checklists/new-project.md, in order. */
export const STEPS: readonly string[];
export const LICENCE_FILE: string;
/** The sections of docs/PRODUCT.md that need an answer. */
export const PRODUCT_SECTIONS: readonly string[];
/** What GitHub said: the parsed body, of an error too, or null if it said nothing. */
export interface Answer {
  ok: boolean;
  body: unknown;
}
export interface StepState {
  step: string;
  /** `yours`: only a person can tell. `unknown`: GitHub did not answer. */
  state: 'done' | 'left' | 'yours' | 'unknown';
  lines: string[];
}
/** `ask` takes a path under `repos/{owner}/{repo}/`; `origin` is the git remote. */
export function checkProject(options: {
  root: string;
  ask: (path: string) => Answer;
  origin?: string;
}): StepState[];
