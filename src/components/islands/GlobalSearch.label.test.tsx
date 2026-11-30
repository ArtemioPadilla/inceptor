// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import GlobalSearch from './GlobalSearch';

/**
 * Issue #368: axe `label-content-name-mismatch` (WCAG 2.5.3 Label in Name) on
 * every page. The header's search button showed "Search ⌘K" but was named
 * "Open global search (⌘K)", so "click Search" in voice control matched
 * nothing, and the axe gate was red on all routes.
 *
 * Contracts:
 *  - the accessible name contains the visible text, so no aria-label overrides it;
 *  - below `sm`, where the visible text is hidden, a screen-reader-only label
 *    still names the icon-only button;
 *  - the shortcut is declared with aria-keyshortcuts, not folded into the name.
 */
const trigger = () => document.getElementById('global-search-trigger') as HTMLButtonElement;

describe('GlobalSearch trigger', () => {
  it('is named by its visible text, with no aria-label overriding it', () => {
    render(<GlobalSearch />);
    expect(trigger()).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('button', { name: /^search\b/i })).toBe(trigger());
    const visible = trigger().querySelector('span.sm\\:inline')?.textContent?.trim();
    expect(visible).toBe('Search');
  });

  it('keeps a name when the visible text is hidden (mobile)', () => {
    render(<GlobalSearch />);
    const srOnly = trigger().querySelector('.sr-only');
    expect(srOnly).not.toBeNull();
    expect(srOnly).toHaveClass('sm:hidden');
    expect(srOnly?.textContent?.trim()).toBe('Search');
  });

  it('declares the keyboard shortcut', () => {
    render(<GlobalSearch />);
    expect(trigger()).toHaveAttribute('aria-keyshortcuts', 'Meta+K Control+K');
  });
});
