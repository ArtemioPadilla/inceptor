// @vitest-environment jsdom
/**
 * The WebGL hero moves once and then holds still (#529). Cases are state
 * transitions of its loop: running, off screen, hidden tab, at rest, and
 * reduced motion turned on. jsdom draws nothing, so three.js, the frame clock
 * and the observers are stand-ins: what is checked is who asks for frames.
 */
import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Hero3D from './Hero3D';

const drawn = vi.hoisted(() => ({
  renderers: 0,
  renders: 0,
  group: null as null | { rotation: { x: number; y: number } },
}));

vi.mock('three', () => {
  const vector = () => ({ x: 0, y: 0, z: 0, set() {} });
  class Thing {
    position = vector();
    rotation = vector();
    color = { setHex() {} };
    material: unknown;
    aspect = 1;
    constructor(_geometry?: unknown, material?: unknown) {
      this.material = material;
    }
    add() {}
    lookAt() {}
    setViewOffset() {}
    updateProjectionMatrix() {}
    dispose() {}
  }
  class Group extends Thing {
    constructor() {
      super();
      drawn.group = this;
    }
  }
  class WebGLRenderer {
    domElement = document.createElement('canvas');
    constructor() {
      drawn.renderers++;
    }
    setPixelRatio() {}
    setSize() {}
    render() {
      drawn.renders++;
    }
    getContext() {
      return { isContextLost: () => false };
    }
    dispose() {}
  }
  return {
    WebGLRenderer,
    Group,
    Scene: Thing,
    PerspectiveCamera: Thing,
    AmbientLight: Thing,
    DirectionalLight: Thing,
    BoxGeometry: Thing,
    EdgesGeometry: Thing,
    MeshStandardMaterial: Thing,
    LineBasicMaterial: Thing,
    Mesh: Thing,
    LineSegments: Thing,
    Clock: class {
      getElapsedTime() {
        return 0;
      }
    },
  };
});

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

let onScreen: (visible: boolean) => void;
let resized: () => void;
let reduceMotion: (on: boolean) => void;
let tabHidden = false;
function hideTab(hidden: boolean) {
  tabHidden = hidden;
  document.dispatchEvent(new Event('visibilitychange'));
}

beforeEach(() => {
  drawn.renderers = 0;
  drawn.renders = 0;
  drawn.group = null;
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
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(cb: () => void) {
        resized = cb;
      }
      observe() {}
      disconnect() {}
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
    expect(drawn.group?.rotation).toMatchObject({ x: 0, y: -0.54 });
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
    expect(drawn.group?.rotation.y).toBe(-0.54);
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
    expect(drawn.group?.rotation.y).toBe(-0.54);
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
