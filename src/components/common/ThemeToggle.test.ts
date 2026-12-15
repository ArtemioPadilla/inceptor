import { describe, expect, it } from 'vitest';
import source from './ThemeToggle.astro?raw';

describe('ThemeToggle.astro', () => {
  it('declares the switcher button with correct id', () => {
    expect(source).toMatch(/id=["']theme-toggle["']/);
  });

  // Three states (system, light, dark), so not a toggle button: no
  // aria-pressed. The name says the current mode and what a press does, and a
  // polite live region announces the new mode after a press.
  it('names the mode and the next one, with no aria-pressed', () => {
    expect(source).not.toMatch(/aria-pressed=/);
    expect(source).toMatch(
      /aria-label=\{`\$\{t\.system\}\. \$\{t\.next\} \$\{t\.names\.light\}\.`\}/,
    );
    expect(source).toMatch(/setAttribute\('aria-label'/);
    expect(source).toMatch(/role="status" aria-live="polite"/);
  });

  it('localizes the three modes (en default, es supported)', () => {
    expect(source).toMatch(/system: 'Theme: match the system'/);
    expect(source).toMatch(/dark: 'Tema: oscuro'/);
    expect(source).toMatch(/lang = 'en'/);
  });

  it('shows one icon per mode', () => {
    for (const mode of ['system', 'light', 'dark']) {
      expect(source).toContain(`group-data-[mode=${mode}]:block`);
    }
  });

  // localStorage and classList side effects live in src/stores/theme.ts.
  it('delegates to the store and follows its mode', () => {
    expect(source).toMatch(/cycleThemeMode/);
    expect(source).toMatch(/from '@\/stores\/theme'/);
    expect(source).toMatch(/\$themeMode\.subscribe/);
  });
});
