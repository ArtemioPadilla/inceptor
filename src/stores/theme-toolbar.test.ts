// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { $theme, toggleTheme } from './theme';

/**
 * The theme store keeps <html class="dark">, localStorage and, in generated
 * projects, the browser toolbar colour (<meta name="theme-color" data-light
 * data-dark>) in step. The scaffold's own tag has no data attributes: it must
 * be left alone.
 */
describe('theme store and the browser toolbar colour', () => {
  let unsubscribe: () => void;
  beforeEach(() => {
    document.documentElement.classList.remove('dark');
    localStorage.clear();
    document.head.innerHTML = '';
    // Subscribing mounts the store (onMount), which wires the side effects.
    unsubscribe = $theme.subscribe(() => {});
  });
  afterEach(() => {
    unsubscribe();
    document.head.innerHTML = '';
  });

  it('toggling updates the class, the storage and the toolbar colour', () => {
    document.head.innerHTML =
      '<meta name="theme-color" content="#ffffff" data-light="#ffffff" data-dark="#0a0a0a">';
    const bar = () => document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content;
    toggleTheme();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(bar()).toBe('#0a0a0a');
    toggleTheme();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(bar()).toBe('#ffffff');
  });

  it("leaves a theme-color without data attributes (the scaffold's brand colour) alone", () => {
    document.head.innerHTML = '<meta name="theme-color" content="#10b981">';
    toggleTheme();
    expect(document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content).toBe(
      '#10b981',
    );
  });

  it('follows the system after a click lands on the system appearance (HIG Dark Mode)', () => {
    // jsdom has no matchMedia: the system reads as light. The store may still
    // hold the previous test's value (nanostores delays unmounting), so start light.
    $theme.set('light');
    toggleTheme(); // dark: an explicit choice, stored
    expect(localStorage.getItem('theme')).toBe('dark');
    toggleTheme(); // back to light, which is the system's: follow it again
    expect(localStorage.getItem('theme')).toBeNull();
  });
});
