// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { applyModKeyHints, isApplePlatform, modKeyLabel, shortcutLabel } from './mod-key';

const nav = (platform: string) => ({ platform, userAgent: '' }) as unknown as Navigator;

describe('platform modifier key (HIG Keyboards)', () => {
  it('shows ⌘ on Apple platforms and Ctrl elsewhere', () => {
    expect(isApplePlatform(nav('MacIntel'))).toBe(true);
    expect(isApplePlatform(nav('iPhone'))).toBe(true);
    expect(modKeyLabel(nav('Win32'))).toBe('Ctrl');
    expect(modKeyLabel(nav('Linux x86_64'))).toBe('Ctrl');
    expect(shortcutLabel('K', nav('MacIntel'))).toBe('⌘K');
    expect(shortcutLabel('K', nav('Win32'))).toBe('Ctrl K');
    expect(isApplePlatform(undefined)).toBe(false);
  });

  it('rewrites the server-rendered ⌘ hints once the platform is known', () => {
    document.body.innerHTML =
      '<kbd data-mod-key="K">⌘K</kbd><input data-mod-placeholder="Search docs… ({mod})" placeholder="Search docs… (⌘K)">';
    applyModKeyHints();
    const expected = shortcutLabel('K');
    expect(document.querySelector('kbd')!.textContent).toBe(expected);
    expect(document.querySelector('input')!.placeholder).toBe(`Search docs… (${expected})`);
  });
});
