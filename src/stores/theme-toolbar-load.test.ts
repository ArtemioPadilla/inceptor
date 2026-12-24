// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { $theme } from './theme';

/**
 * #388: the server renders the light toolbar colour. A page that opens in
 * dark (the head script already set .dark) must paint it dark when the store
 * mounts, not only after the theme changes.
 */
let unsubscribe = () => {};
afterEach(() => unsubscribe());

it('a page that opens in dark paints the browser toolbar dark at once', () => {
  document.head.innerHTML =
    '<meta name="theme-color" content="#ffffff" data-light="#ffffff" data-dark="#0a0a0a">';
  document.documentElement.classList.add('dark');
  unsubscribe = $theme.subscribe(() => {});
  expect(document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content).toBe(
    '#0a0a0a',
  );
});
