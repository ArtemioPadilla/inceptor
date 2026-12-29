// @vitest-environment jsdom
/**
 * The WebGL hero, run (#529, #535). Cases are state transitions of the island:
 * not started, running, off screen, hidden tab, at rest, context lost and
 * restored, unmounted. jsdom draws nothing, so the renderer, the frame clock
 * and the observers are stand-ins. The scene itself is built with the installed
 * three.js, so a removed or deprecated API shows up here.
 */
import { readFileSync } from 'node:fs';
import { render } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import Hero3D from './Hero3D';

const drawn = vi.hoisted(() => ({
  renderers: 0,
  renders: 0,
  disposed: 0,
  lost: false,
  refuse: false,
  scene: null as null | import('three').Scene,
}));

vi.mock('three', async (importOriginal) => ({
  ...(await importOriginal<typeof import('three')>()),
  WebGLRenderer: class {
    domElement = document.createElement('canvas');
    constructor() {
      if (drawn.refuse) throw new Error('no WebGL');
      drawn.renderers++;
    }
    setPixelRatio() {}
    setSize() {}
    render(scene: import('three').Scene) {
      drawn.renders++;
      drawn.scene = scene;
    }
    getContext() {
      return { isContextLost: () => drawn.lost };
    }
    dispose() {
      drawn.disposed++;
    }
  },
}));

/** The group of plates: the only child of the scene that is not a light. */
const stack = () => drawn.scene?.children.find((child) => child.type === 'Group');

const frames = new Map<number, FrameRequestCallback>();
let now = 0;
let nextId = 1;
/** Runs the screen for `ms`, 100 ms per frame. */
function run(ms: number) {
  for (let t = 0; t < ms; t += 100) {
    now += 100;
    const due = [...frames.values()];
    frames.clear();
    due.forEach((cb) => cb(now));
  }
}

let observing = 0;
let onScreen: (visible: boolean) => void;
let resized: () => void;
let reduceMotion: (on: boolean) => void;
let tabHidden = false;
function hideTab(hidden: boolean) {
  tabHidden = hidden;
  document.dispatchEvent(new Event('visibilitychange'));
}

// The first import of the real three.js is slow: not inside a test's waitFor.
beforeAll(async () => {
  await import('three');
});

beforeEach(() => {
  Object.assign(drawn, { renderers: 0, renders: 0, disposed: 0, scene: null });
  drawn.lost = false;
  drawn.refuse = false;
  observing = 0;
  frames.clear();
  now = 0;
  tabHidden = false;
  (window as Window & { __forceWebgl?: boolean }).__forceWebgl = true;
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
    frames.set(nextId, cb);
    return nextId++;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
        onScreen = (visible) => cb([{ isIntersecting: visible }]);
      }
      observe() {
        observing++;
      }
      disconnect() {
        observing--;
      }
    },
  );
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(cb: () => void) {
        resized = cb;
      }
      observe() {
        observing++;
      }
      disconnect() {
        observing--;
      }
    },
  );
  const query = Object.assign(new EventTarget(), { matches: false });
  reduceMotion = (on) => {
    query.matches = on;
    query.dispatchEvent(new Event('change'));
  };
  vi.stubGlobal('matchMedia', () => query);
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => tabHidden);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function mount() {
  const view = render(
    <section className="hm">
      <Hero3D />
    </section>,
  );
  await vi.waitFor(() => expect(drawn.renderers).toBe(1));
  return { ...view, section: view.container.querySelector<HTMLElement>('.hm')! };
}

describe('Hero3D comes to rest', () => {
  it('moves at first and asks for no frame 5 s after starting', async () => {
    const { section } = await mount();
    run(1000);
    expect(frames.size).toBe(1);
    expect(section.dataset.webgl).toBe('on');
    run(4000);
    expect(frames.size).toBe(0);
  });

  it('rests on the same pose whatever the pointer did', async () => {
    await mount();
    run(500);
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 900, clientY: 700 }));
    run(4500);
    expect(stack()?.rotation).toMatchObject({ x: 0, y: -0.54 });
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 10, clientY: 10 }));
    expect(frames.size).toBe(0);
  });

  it('redraws the resting picture on a resize without restarting the loop', async () => {
    await mount();
    run(5000);
    const before = drawn.renders;
    resized();
    expect(drawn.renders).toBe(before + 1);
    expect(frames.size).toBe(0);
  });
});

describe('Hero3D stops when nobody sees it', () => {
  it('asks for no frame off screen, and goes on when it comes back', async () => {
    await mount();
    run(1000);
    onScreen(false);
    expect(frames.size).toBe(0);
    onScreen(true);
    expect(frames.size).toBe(1);
  });

  it('asks for no frame in a hidden tab, and goes on when it comes back', async () => {
    await mount();
    run(1000);
    hideTab(true);
    expect(frames.size).toBe(0);
    hideTab(false);
    expect(frames.size).toBe(1);
  });

  it('back after its 5 s it draws the resting pose once and stops', async () => {
    await mount();
    run(1000);
    onScreen(false);
    run(10_000);
    onScreen(true);
    run(100);
    expect(stack()?.rotation.y).toBe(-0.54);
    expect(frames.size).toBe(0);
  });

  it('coming back after it has rested asks for nothing', async () => {
    await mount();
    run(5000);
    onScreen(false);
    onScreen(true);
    hideTab(true);
    hideTab(false);
    expect(frames.size).toBe(0);
  });
});

describe('Hero3D and the preference not to move', () => {
  it('stops on the resting pose when reduced motion is turned on, and stays stopped', async () => {
    await mount();
    run(1000);
    reduceMotion(true);
    expect(frames.size).toBe(0);
    expect(stack()?.rotation.y).toBe(-0.54);
    reduceMotion(false);
    onScreen(true);
    expect(frames.size).toBe(0);
  });

  it('with the DNA motion `still` it loads nothing: the CSS picture stays', async () => {
    // What a browser computes under the DNA's `:root { --hero-motion: none }`;
    // jsdom does not inherit custom properties.
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      color: '',
      getPropertyValue: (name: string) => (name === '--hero-motion' ? 'none' : ''),
    } as CSSStyleDeclaration);
    const { container } = render(<Hero3D />);
    await new Promise((r) => setTimeout(r, 20));
    expect(drawn.renderers).toBe(0);
    expect(frames.size).toBe(0);
    expect(container.querySelector('canvas')).toBeNull();
  });
});

describe('Hero3D starts', () => {
  it('runs on three.js 0.188, types included, and building the scene warns nothing', async () => {
    const warn = vi.spyOn(console, 'warn');
    await mount();
    run(5000);
    expect((await import('three')).REVISION).toBe('188');
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(pkg.dependencies.three).toMatch(/^\^0\.188\./);
    expect(pkg.devDependencies['@types/three']).toMatch(/^\^0\.188\./);
    expect(warn).not.toHaveBeenCalled();
  });

  it('adds one canvas that is hidden from readers, and marks the hero once drawn', async () => {
    const { container, section } = await mount();
    const canvases = container.querySelectorAll('canvas');
    expect(canvases).toHaveLength(1);
    expect(canvases[0]?.getAttribute('aria-hidden')).toBe('true');
    expect(drawn.renders).toBe(1);
    expect(section.dataset.webgl).toBe('on');
    expect(stack()?.children).toHaveLength(5);
  });

  it('without WebGL nothing replaces the CSS picture', async () => {
    drawn.refuse = true;
    const { container } = render(
      <section className="hm">
        <Hero3D />
      </section>,
    );
    await new Promise((r) => setTimeout(r, 20));
    expect(container.querySelector('canvas')).toBeNull();
    expect(container.querySelector<HTMLElement>('.hm')?.dataset.webgl).toBeUndefined();
    expect(frames.size).toBe(0);
  });

  it('on a GPU drawn by the CPU it does not start', async () => {
    delete (window as Window & { __forceWebgl?: boolean }).__forceWebgl;
    const { container } = render(<Hero3D />);
    await new Promise((r) => setTimeout(r, 20));
    expect(drawn.renderers).toBe(0);
    expect(container.querySelector('canvas')).toBeNull();
  });
});

describe('Hero3D when the GPU drops the context', () => {
  const contextEvent = (container: HTMLElement, type: string) =>
    container.querySelector('canvas')!.dispatchEvent(new Event(type));

  it('gives the CSS picture back, and takes it again once restored', async () => {
    const { container, section } = await mount();
    run(5000);
    drawn.lost = true;
    contextEvent(container, 'webglcontextlost');
    expect(section.dataset.webgl).toBeUndefined();
    resized(); // a redraw on a lost context must not hide the CSS picture
    expect(section.dataset.webgl).toBeUndefined();
    drawn.lost = false;
    contextEvent(container, 'webglcontextrestored');
    expect(section.dataset.webgl).toBe('on');
    expect(frames.size).toBe(0);
  });
});

describe('Hero3D cleans up on unmount', () => {
  it('releases the renderer, every geometry and material, the canvas and the frame', async () => {
    const view = await mount();
    run(1000);
    const resources = new Set<import('three').BufferGeometry | import('three').Material>();
    drawn.scene?.traverse((node) => {
      const mesh = node as Partial<import('three').Mesh>;
      if (mesh.geometry) resources.add(mesh.geometry);
      if (mesh.material) resources.add(mesh.material as import('three').Material);
    });
    let released = 0;
    resources.forEach((r) =>
      (r as import('three').Material).addEventListener('dispose', () => released++),
    );
    expect(resources.size).toBeGreaterThan(0);

    view.unmount();

    expect(released).toBe(resources.size);
    expect(drawn.disposed).toBe(1);
    expect(view.container.querySelector('canvas')).toBeNull();
    expect(frames.size).toBe(0);
    expect(observing).toBe(0);
  });

  it('listens to nothing afterwards: tab, motion preference and theme draw nothing', async () => {
    const view = await mount();
    const { section } = view;
    view.unmount();
    const before = drawn.renders;
    expect(section.dataset.webgl).toBeUndefined();
    hideTab(true);
    hideTab(false);
    reduceMotion(true);
    document.documentElement.classList.toggle('dark');
    await new Promise((r) => setTimeout(r, 0)); // a MutationObserver reports late
    document.documentElement.classList.remove('dark');
    expect(drawn.renders).toBe(before);
    expect(frames.size).toBe(0);
  });

  it('unmounted before three.js arrives, it creates no renderer', async () => {
    const view = render(<Hero3D />);
    view.unmount();
    await new Promise((r) => setTimeout(r, 20));
    expect(drawn.renderers).toBe(0);
  });
});
