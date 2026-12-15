// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Kbd, kbdLabels } from './kbd';

/** #427: shortcut hints say ⌘ on Apple platforms and Ctrl elsewhere (Apple HIG, Keyboards). */
describe('Kbd', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('labels modifiers per platform; other keys pass through', () => {
    expect(kbdLabels(['mod', 'K'], true)).toEqual(['⌘', 'K']);
    expect(kbdLabels(['mod', 'K'], false)).toEqual(['Ctrl', 'K']);
    expect(kbdLabels(['Shift', 'alt', 'P'], true)).toEqual(['⇧', '⌥', 'P']);
    expect(kbdLabels(['shift', 'alt', 'P'], false)).toEqual(['Shift', 'Alt', 'P']);
  });

  it('renders Ctrl on Windows after hydration', () => {
    vi.stubGlobal('navigator', { platform: 'Win32', userAgent: 'Windows NT 10.0' });
    render(<Kbd keys={['mod', 'K']} data-testid="k" />);
    const keys = screen.getByTestId('k').querySelectorAll('kbd');
    expect([...keys].map((k) => k.textContent)).toEqual(['Ctrl', 'K']);
  });

  it('renders ⌘ on a Mac', () => {
    vi.stubGlobal('navigator', { platform: 'MacIntel', userAgent: 'Macintosh' });
    render(<Kbd keys={['mod', 'K']} data-testid="k" />);
    expect(screen.getByTestId('k').textContent).toBe('⌘K');
  });

  it('without keys, renders its children as one key', () => {
    render(<Kbd>esc</Kbd>);
    expect(screen.getByText('esc').tagName).toBe('KBD');
  });
});
