/** Type declarations for aria-invariants.mjs — consumed by tsc and astro check. */
export type AriaInvariant =
  | 'one-main'
  | 'one-h1'
  | 'named-controls'
  | 'distinct-navigation'
  | 'named-dialogs'
  | 'focus-visible-to-at';
export const INVARIANTS: AriaInvariant[];
export interface FocusFacts {
  description: string;
  hiddenBy: string | null;
}
export function checkAriaInvariants(
  tree: unknown,
  facts?: { focus?: FocusFacts | null },
): { invariant: AriaInvariant; message: string }[];
export function readFocusFacts(win?: Window): FocusFacts | null;
