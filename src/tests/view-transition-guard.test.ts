// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import baseLayout from '../layouts/BaseLayout.astro?raw';

/**
 * Issue #355: BaseLayout opts its pages into cross-document View Transitions.
 * When the browser aborts one (a navigation that starts before the last one
 * settled, a fast back/forward, a page that does not opt in), the transition's
 * promises reject and nothing awaits them, so each abort became an
 * "Uncaught (in promise)" console error: noise that buries real errors and
 * trips console guards and error reporting.
 *
 * The guard is an inline script in BaseLayout's <head>. This runs the guard AS
 * SHIPPED (extracted from the layout source) against synthetic `pageswap` /
 * `pagereveal` events whose transition promises reject.
 */

// runs the code: the inline script of the layout, against invented events
function guardSource(): string {
  const blocks = [...baseLayout.matchAll(/<script is:inline>([\s\S]*?)<\/script>/g)].map(
    (m) => m[1]!,
  );
  const guard = blocks.find((code) => code.includes('pagereveal'));
  if (!guard) throw new Error('BaseLayout.astro has no inline script handling pagereveal');
  return guard;
}

const aborted = () => {
  const p = Promise.reject(new DOMException('Transition was skipped', 'AbortError'));
  return p;
};

function fire(type: 'pageswap' | 'pagereveal', viewTransition: unknown) {
  const event = new Event(type);
  Object.defineProperty(event, 'viewTransition', { value: viewTransition });
  window.dispatchEvent(event);
}

/** Lets unhandled-rejection tracking run (it reports after the microtask queue drains). */
const settle = () => new Promise<void>((done) => setTimeout(done, 20));

let unhandled: unknown[];
const onUnhandled = (reason: unknown) => unhandled.push(reason);
const installed: { type: string; fn: EventListener }[] = [];
const realAdd = window.addEventListener.bind(window);

beforeEach(() => {
  unhandled = [];
  process.on('unhandledRejection', onUnhandled);
  // Record what the guard registers so each test can remove it again.
  window.addEventListener = ((type: string, fn: EventListener, opts?: unknown) => {
    installed.push({ type, fn });
    realAdd(type, fn, opts as AddEventListenerOptions);
  }) as typeof window.addEventListener;
});

afterEach(() => {
  process.off('unhandledRejection', onUnhandled);
  window.addEventListener = realAdd as typeof window.addEventListener;
  for (const { type, fn } of installed.splice(0)) window.removeEventListener(type, fn);
});

const runGuard = () => new Function(guardSource()).call(window);

describe('view-transition rejection guard (BaseLayout)', () => {
  it('without the guard, an aborted transition IS an unhandled rejection (the bug)', async () => {
    fire('pagereveal', { ready: aborted(), finished: aborted(), updateCallbackDone: aborted() });
    await settle();
    expect(unhandled.length).toBeGreaterThan(0);
  });

  it.each(['pageswap', 'pagereveal'] as const)(
    'handles every rejected promise of a %s transition',
    async (type) => {
      runGuard();
      fire(type, { ready: aborted(), finished: aborted(), updateCallbackDone: aborted() });
      await settle();
      expect(unhandled).toEqual([]);
    },
  );

  it('ignores events with no transition, and transitions without some promises', async () => {
    runGuard();
    expect(() => fire('pagereveal', null)).not.toThrow();
    expect(() => fire('pageswap', { finished: aborted() })).not.toThrow();
    await settle();
    expect(unhandled).toEqual([]);
  });

  it.each([
    ['/inceptor/gallery/', false],
    ['/inceptor/example.html', true],
    ['/outside/', true],
  ])('skips browser-only transitions before navigating to %s when needed', (target, shouldSkip) => {
    runGuard();
    document.documentElement.setAttribute('data-transition-base', '/inceptor/');
    const skipTransition = vi.fn();
    const event = new Event('pageswap');
    Object.defineProperties(event, {
      viewTransition: { value: { skipTransition } },
      activation: { value: { entry: { url: new URL(target, window.location.href).href } } },
    });
    window.dispatchEvent(event);
    expect(skipTransition).toHaveBeenCalledTimes(Number(shouldSkip));
    document.documentElement.removeAttribute('data-transition-base');
  });

  it('is an inline <head> script that runs before the module scripts and first paint', () => {
    const head = baseLayout.slice(baseLayout.indexOf('<head>'), baseLayout.indexOf('</head>'));
    const guardAt = head.indexOf('pagereveal');
    expect(guardAt).toBeGreaterThan(-1);
    const firstModule = head.search(/<script>\s/);
    expect(firstModule).toBeGreaterThan(-1);
    expect(guardAt).toBeLessThan(firstModule);
  });
});
