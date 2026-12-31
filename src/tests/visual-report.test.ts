import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it, vi } from 'vitest';

/**
 * `visual.yml` uploads `playwright-report/` to say what failed, and nothing wrote it:
 * a browser test that hung in CI left only its name.
 */
describe('the report of the browser run in CI', () => {
  afterAll(() => vi.unstubAllEnvs());

  it('is written where the workflow picks it up', async () => {
    vi.stubEnv('CI', '1');
    vi.resetModules();
    const { default: config } = await import('../../playwright.config');
    const names = [config.reporter].flat(2).filter((part) => typeof part === 'string');
    expect(names).toContain('html');
    expect(names).toContain('github');
    expect(readFileSync('.github/workflows/visual.yml', 'utf8')).toContain(
      'path: playwright-report/',
    );
  });
});
