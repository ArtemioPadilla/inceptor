/**
 * The platform's command modifier, for shortcut hints (Apple HIG, Keyboards:
 * "Use modifier keys in ways that people expect"). Apple platforms show ⌘;
 * Windows, Linux, ChromeOS and Android show Ctrl. Handlers already accept
 * both keys; this only changes what the hint says.
 */
export function isApplePlatform(nav: Navigator | undefined = globalThis.navigator): boolean {
  if (!nav) return false;
  const data = (nav as Navigator & { userAgentData?: { platform?: string } }).userAgentData;
  const platform = data?.platform || nav.platform || nav.userAgent || '';
  return /mac|iphone|ipad|ipod/i.test(platform);
}

/** The modifier's label: `⌘` on Apple platforms, `Ctrl` elsewhere. */
export function modKeyLabel(nav?: Navigator): string {
  return isApplePlatform(nav) ? '⌘' : 'Ctrl';
}

/** A shortcut hint such as `⌘K` or `Ctrl K`. */
export function shortcutLabel(key: string, nav?: Navigator): string {
  return isApplePlatform(nav) ? `⌘${key}` : `Ctrl ${key}`;
}

/**
 * Rewrites the static `⌘` hints the server rendered once the platform is
 * known: `[data-mod-key="K"]` gets its text, `[data-mod-placeholder]` its
 * placeholder (with `{mod}` replaced). Safe to call more than once.
 */
export function applyModKeyHints(root: ParentNode = document): void {
  for (const el of root.querySelectorAll<HTMLElement>('[data-mod-key]')) {
    el.textContent = shortcutLabel(el.dataset.modKey ?? '');
  }
  for (const el of root.querySelectorAll<HTMLInputElement>('[data-mod-placeholder]')) {
    el.placeholder = (el.dataset.modPlaceholder ?? '').replace('{mod}', shortcutLabel('K'));
  }
}
