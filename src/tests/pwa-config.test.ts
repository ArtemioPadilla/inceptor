import { describe, expect, it } from 'vitest';
// Import the raw source of astro.config.mjs so we can assert on the text without
// actually executing the Astro/Vite module graph (which would require a full build
// environment). This is the same pattern used by other config-assertion tests in
// this project.
import config from '../../astro.config.mjs?raw';

describe('astro.config.mjs PWA setup', () => {
  it('imports @vite-pwa/astro', () => {
    expect(config).toMatch(/from\s+['"]@vite-pwa\/astro['"]/);
  });

  it('registers AstroPWA in integrations[]', () => {
    expect(config).toMatch(/AstroPWA\s*\(/);
  });

  it("uses 'autoUpdate' registerType", () => {
    expect(config).toMatch(/registerType:\s*['"]autoUpdate['"]/);
  });

  it('declares a manifest with required fields', () => {
    expect(config).toMatch(/short_name/);
    expect(config).toMatch(/theme_color/);
    expect(config).toMatch(/start_url/);
  });

  it('caches the GitHub API with StaleWhileRevalidate', () => {
    // The urlPattern regex in astro.config.mjs reads `/^https:\/\/api\.github\.com\/.*$/`.
    // When Vite imports the file with ?raw, the backslashes are kept verbatim, so
    // the dot in "github.com" appears as "github\.com" in the string —
    // asserting on "github-api" (the cacheName) sidesteps the escaping issue
    // while still proving the GitHub API cache rule is present.
    expect(config).toContain('github-api');
    expect(config).toMatch(/StaleWhileRevalidate/);
  });

  // #530: three.js is 480 kB that only the WebGL hero uses.
  it('keeps three.js out of the precache', () => {
    expect(config).toMatch(/globIgnores:\s*\[[^\]]*'_astro\/three\.\*\.js'/);
  });

  it('caches three.js when it is used, so a hero seen once works offline', () => {
    expect(config).toMatch(/handler:\s*'CacheFirst',\s*options:\s*\{\s*cacheName:\s*'three'/);
  });

  it('finds the cached copy of three.js whatever the server says it varies on', () => {
    // `Vary: Origin` (astro preview sends it) hid the copy from the module request.
    expect(config).toMatch(/cacheName:\s*'three',[^\n]*\n?[\s\S]{0,200}?ignoreVary:\s*true/);
  });
});
