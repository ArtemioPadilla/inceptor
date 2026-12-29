// @vitest-environment jsdom
import { render, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Hero3D from '../components/islands/Hero3D';

/**
 * #530: the service worker no longer precaches three.js. On a first visit it
 * is not yet in control when the hero imports three, so the runtime cache does
 * not see that request: the hero has to put the chunk there itself.
 */
// No GPU here: the renderer throws and the CSS picture stays, as in a browser.
vi.mock('three', () => ({
  WebGLRenderer: class {
    constructor() {
      throw new Error('no WebGL');
    }
  },
}));

const CHUNK = 'https://site.test/_astro/three.module.NEW.js';
const OLD = 'https://site.test/_astro/three.module.OLD.js';
const add = vi.fn(async () => undefined);
const remove = vi.fn(async () => true);
const open = vi.fn(async () => ({
  match: async () => undefined,
  add,
  keys: async () => [{ url: OLD }],
  delete: remove,
}));

beforeEach(() => {
  (window as Window & { __forceWebgl?: boolean }).__forceWebgl = true;
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.stubGlobal('caches', { open });
  vi.spyOn(performance, 'getEntriesByType').mockReturnValue([
    { name: 'https://site.test/_astro/Hero3D.abc.js' },
    { name: CHUNK },
  ] as PerformanceEntry[]);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.clearAllMocks();
  Reflect.deleteProperty(navigator, 'serviceWorker');
});

const serviceWorker = (ready: Promise<unknown>) =>
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { ready } });

describe('Hero3D offline copy of three.js', () => {
  it('stores the chunk it fetched once the service worker is ready, and drops old ones', async () => {
    serviceWorker(Promise.resolve({}));
    render(<Hero3D />);
    await vi.waitFor(() => expect(add).toHaveBeenCalledWith(CHUNK));
    expect(open).toHaveBeenCalledWith('three');
    expect(add).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(remove).toHaveBeenCalledWith({ url: OLD }));
  });

  it('stores nothing on a site with no service worker', async () => {
    serviceWorker(new Promise(() => {}));
    render(<Hero3D />);
    await new Promise((r) => setTimeout(r, 20));
    expect(open).not.toHaveBeenCalled();
  });
});
