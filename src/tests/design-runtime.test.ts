import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ALLOWED_HOSTS,
  canvasStats,
  lintRuntime,
  lintScroll,
  readStamp,
  type RuntimeSample,
} from '../../scripts/lib/design-runtime.mjs';
import { formatDesignReport } from '../../scripts/lib/design-lint.mjs';
import { parseArgs } from '../../scripts/design-review.mjs';

/**
 * The runtime half of the design review: what only shows with motion allowed
 * (a WebGL picture that never draws) and what a screenshot cannot show
 * (console errors, failed requests, broken images).
 */
const sample = (over: Partial<RuntimeSample> = {}): RuntimeSample => ({
  origin: 'http://localhost:4321',
  consoleErrors: [],
  requests: [],
  brokenImages: [],
  scenes: [],
  webgl: true,
  ...over,
});
const rules = (over: Partial<RuntimeSample>, allowHosts?: string[]) =>
  lintRuntime(sample(over), { allowHosts }).findings.map((f) => `${f.severity}:${f.rule}`);

/** RGBA pixels of a w×h picture painted by `at(x, y)`. */
const pixels = (w: number, h: number, at: (x: number, y: number) => [number, number, number]) => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) data.set([...at(x, y), 255], (y * w + x) * 4);
  return data;
};

describe('canvasStats: was anything drawn?', () => {
  it('a flat picture has nothing different from its corner', () => {
    expect(canvasStats(pixels(160, 100, () => [250, 250, 250]))).toEqual({
      diffShare: 0,
      colors: 1,
    });
  });

  it('a drawn object covers a share of the picture in several colours', () => {
    const s = canvasStats(
      pixels(160, 100, (x, y) => (x > 60 && y > 30 ? [x, y, 120] : [255, 255, 255])),
    );
    expect(s.diffShare).toBeGreaterThan(0.3);
    expect(s.colors).toBeGreaterThan(10);
  });
});

describe('lintRuntime', () => {
  it('a healthy page has no findings', () => {
    expect(rules({ scenes: [{ found: true, diffShare: 0.17, colors: 129 }] })).toEqual([]);
  });

  it('a WebGL scene that never appears, or draws nothing, is an error', () => {
    expect(rules({ scenes: [{ found: false }] })).toEqual(['error:canvas-missing']);
    expect(rules({ scenes: [{ found: true, diffShare: 0, colors: 1 }] })).toEqual([
      'error:canvas-blank',
    ]);
    // A flat fill of one other colour is not a picture either.
    expect(rules({ scenes: [{ found: true, diffShare: 0.5, colors: 2 }] })).toEqual([
      'error:canvas-blank',
    ]);
  });

  it('without WebGL in the review browser the scene is reported as not checked', () => {
    expect(rules({ webgl: false, scenes: [{ found: false }] })).toEqual(['warn:canvas-unchecked']);
  });

  it('own failures are errors; third-party ones are warnings; aborted requests are normal', () => {
    const own = 'http://localhost:4321/a.js';
    const other = 'https://cdn.example.com/x.js';
    expect(rules({ requests: [{ url: own, status: 404 }] })).toEqual(['error:request-failed']);
    expect(rules({ requests: [{ url: own, failure: 'net::ERR_ABORTED' }] })).toEqual([]);
    expect(
      rules({ requests: [{ url: other, failure: 'net::ERR_FAILED' }] }, ['cdn.example.com']),
    ).toEqual(['warn:request-failed']);
    expect(rules({ consoleErrors: ['TypeError: x is undefined'] })).toEqual([
      'error:console-error',
    ]);
    // The browser logs every failed request again: one finding is enough.
    expect(
      rules({
        consoleErrors: ['Failed to load resource: the server responded with a status of 404'],
        requests: [{ url: own, status: 404 }],
      }),
    ).toEqual(['error:request-failed']);
    expect(rules({ consoleErrors: [`Access to fetch at '${other}' has been blocked`] })).toEqual([
      'warn:console-error',
    ]);
    expect(rules({ brokenImages: ['/hero.png'] })).toEqual(['error:broken-image']);
  });

  it('a third-party host is named once, unless it is allowed', () => {
    const requests = [
      { url: 'https://fonts.example.com/a', status: 200 },
      { url: 'https://fonts.example.com/b', status: 200 },
      { url: `https://${DEFAULT_ALLOWED_HOSTS[0]}/repos`, status: 200 },
      { url: 'data:image/png;base64,AA', status: 200 },
      { url: 'http://localhost:4321/ok', status: 200 },
    ];
    expect(rules({ requests })).toEqual(['warn:third-party']);
    expect(rules({ requests }, ['fonts.example.com', 'api.github.com'])).toEqual([]);
  });
});

describe('lintScroll: a scroll-driven scene must move with the scroll', () => {
  const scroll = (scenes: Parameters<typeof lintScroll>[0]['scenes'], supported = true) =>
    lintScroll({ supported, overflowX: 0, scenes }).findings.map((f) => `${f.severity}:${f.rule}`);

  it('passes when the stops show different moments', () => {
    expect(scroll([{ stops: [[0], [0.2], [0.5], [0.8], [1]] }])).toEqual([]);
    // Resting at both ends is a choice; the middle still moves.
    expect(scroll([{ stops: [[0], [0], [0.5], [1], [1]] }])).toEqual([]);
  });

  it('warns when most of the scroll shows the same moment', () => {
    expect(scroll([{ stops: [[0], [0], [0], [0], [1]] }])).toEqual(['warn:scroll-stuck']);
  });

  it('fails a scene with nothing tied to the scroll', () => {
    expect(scroll([{ stops: [[], [], [], [], []] }])).toEqual(['error:scroll-dead']);
  });

  it('accepts a scene that the still motion axis turned off', () => {
    expect(scroll([{ still: true, stops: [[], [], [], [], []] }])).toEqual([]);
  });

  it('says it did not check a browser without scroll timelines', () => {
    expect(scroll([{ stops: [[], [], [], [], []] }], false)).toEqual(['warn:scroll-unchecked']);
  });

  it('reports sideways scroll on a phone held sideways', () => {
    const { findings } = lintScroll({ supported: true, overflowX: 40, scenes: [] });
    expect(findings.map((f) => f.rule)).toEqual(['overflow-x']);
  });
});

describe('the review is stamped with the commit it looked at', () => {
  it('records HEAD, whether the tree was dirty, and when', () => {
    const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const stamp = readStamp(new Date('2026-01-02T03:04:05Z'));
    expect(stamp).toMatchObject({ commit: head, createdAt: '2026-01-02T03:04:05.000Z' });
    expect(typeof stamp.dirty).toBe('boolean');
  });

  it('works outside a git repository', () => {
    expect(readStamp(new Date(), '/')).toMatchObject({ commit: null, dirty: null });
  });

  it('momo compares the stamp with HEAD', () => {
    expect(readFileSync('.claude/agents/momo.md', 'utf8')).toContain('stamp.json');
  });
});

describe('the runtime pass in the CLI and the report', () => {
  it('runs by default, can be turned off, and takes allowed hosts', () => {
    expect(parseArgs([]).runtime).toBe(true);
    expect(parseArgs(['--no-runtime']).runtime).toBe(false);
    expect(parseArgs([]).scroll).toBe(false);
    expect(parseArgs(['--scroll']).scroll).toBe(true);
    expect(parseArgs([]).allowHosts).toEqual(DEFAULT_ALLOWED_HOSTS);
    expect(parseArgs(['--allow-hosts', 'a.dev,b.dev']).allowHosts).toEqual(['a.dev', 'b.dev']);
  });

  it('lists its row and its moving screenshots', () => {
    const md = formatDesignReport([
      {
        url: '/',
        viewport: { width: 1440, height: 900 },
        theme: 'dark',
        pass: 'runtime',
        metrics: { scenes: 1 },
        findings: [{ rule: 'canvas-blank', severity: 'error', message: 'nothing drawn' }],
        screenshots: ['home-moving-dark.png'],
      },
    ]);
    expect(md).toContain('| / (runtime) | 1440×900 | dark |');
    expect(md).toContain('`home-moving-dark.png`');
  });

  it('the states screenshots ask for reduced motion, so they are repeatable', () => {
    const src = readFileSync('scripts/design-review.mjs', 'utf8');
    const states = src.slice(src.indexOf('async function statesPass'));
    expect(states).toMatch(/reducedMotion: 'reduce'/);
  });
});
