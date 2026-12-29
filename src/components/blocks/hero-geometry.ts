/**
 * The geometry of HeroMedia's CSS pictures, dealt from a seed so two projects
 * with the same hero do not draw the same shapes. Spec:
 * docs/design/2026-12-29-hero-geometry.md.
 *
 * Numbers and names only: colour stays in the CSS, on the design tokens. No
 * clock and no chance: the same seed is the same drawing in every build. Without
 * a seed it is the authored drawing. Every range keeps the focus of a picture
 * right of the veil the text sits on.
 */

type Point = { x: number; y: number };
type Plate = { dx: number; dy: number };
type Pattern = 'grid' | 'tiles' | 'bars';
type Ring = {
  rx: number;
  ry: number;
  tilt: number;
  line: 'solid' | 'dashed' | 'faint';
  /** Degrees it arrives from, the one time it moves. */
  turn: number;
  dots: (Point & { r: number })[];
};
type Panel = { x: number; y: number; w: number; h: number };

export type HeroGeometry = {
  exploded: {
    yaw: number;
    tilt: number;
    /** Distance between layers at rest, and at the widest point of its movement. */
    gap: number;
    open: number;
    width: number;
    height: number;
    /** Where the stack sits, in % of the picture: phone, and from `lg`. */
    base: Point;
    lg: Point;
    bottom: Plate;
    middle: (Plate & { pattern: Pattern })[];
    top: Plate;
    cell: number;
    cols: number;
    tiles: number;
    bars: { a: number; b: number; width: number };
  };
  horizon: {
    sunX: number;
    sunTop: number;
    sunSize: number;
    cell: number;
    angle: number;
    floor: number;
    ridge: Point[] | null;
    ridgeHeight: number;
  };
  orbits: { cx: number; cy: number; core: number; rings: Ring[] };
  mesh: {
    b1: { size: number; right: number; top: number };
    b2: { size: number; right: number; bottom: number };
    b3: { size: number; left: number; top: number };
    /** Which token each field takes, as a rotation of the three. */
    shift: number;
    card: { right: number; top: number; width: number };
    rows: number[];
  };
  terrain: {
    seed: number;
    fx: number;
    fy: number;
    surface: number;
    azimuth: number;
    pins: Point[];
    wires: string[];
  };
  device: {
    aspect: string;
    width: number;
    right: number;
    top: number;
    from: number;
    at: Point;
    shift: number;
    layout: 'sidebar' | 'topbar' | 'split' | null;
    panels: Panel[];
    c1: { left: number; top: number };
    c2: { right: number; bottom: number };
  };
  type: {
    right: number;
    bottom: number;
    size: number;
    tilt: number;
    outline: Point;
    echo: boolean;
    shape: {
      kind: 'disc' | 'ring' | 'bars' | 'dots';
      right: number;
      top: number;
      size: number;
    } | null;
  };
};

/** The drawing without a seed: the one the hero had before it took one. */
function authored(): HeroGeometry {
  const flat = { dx: 0, dy: 0 };
  return {
    exploded: {
      yaw: -38,
      tilt: 62,
      gap: 26,
      open: 62,
      width: 64,
      height: 64,
      base: { x: 6, y: 6 },
      lg: { x: 26, y: 10 },
      bottom: flat,
      middle: [
        { ...flat, pattern: 'grid' },
        { ...flat, pattern: 'tiles' },
        { ...flat, pattern: 'bars' },
      ],
      top: flat,
      cell: 14,
      cols: 2,
      tiles: 4,
      bars: { a: 8, b: 30, width: 1 },
    },
    horizon: {
      sunX: 76,
      sunTop: 22,
      sunSize: 34,
      cell: 56,
      angle: 62,
      floor: 70,
      ridge: null,
      ridgeHeight: 0,
    },
    orbits: {
      cx: 470,
      cy: 200,
      core: 26,
      rings: [
        {
          rx: 170,
          ry: 60,
          tilt: 0,
          line: 'solid',
          turn: -40,
          dots: [{ x: 640, y: 200, r: 5 }],
        },
        {
          rx: 120,
          ry: 150,
          tilt: 0,
          line: 'dashed',
          turn: 70,
          dots: [{ x: 470, y: 50, r: 4 }],
        },
        { rx: 190, ry: 190, tilt: 0, line: 'faint', turn: -25, dots: [{ x: 470, y: 10, r: 3 }] },
      ],
    },
    mesh: {
      b1: { size: 55, right: -8, top: -20 },
      b2: { size: 50, right: 18, bottom: -30 },
      b3: { size: 35, left: 45, top: 8 },
      shift: 0,
      card: { right: 9, top: 16, width: 40 },
      rows: [82, 56, 68],
    },
    terrain: {
      seed: 7,
      fx: 0.012,
      fy: 0.02,
      surface: 9,
      azimuth: 235,
      pins: [
        { x: 380, y: 250 },
        { x: 500, y: 180 },
        { x: 590, y: 215 },
      ],
      wires: ['M380 250 L500 180 L590 215', 'M500 180 L580 120'],
    },
    device: {
      aspect: '16 / 10',
      width: 52,
      right: 7,
      top: 18,
      from: 210,
      at: { x: 70, y: 60 },
      shift: 0,
      layout: null,
      panels: [],
      c1: { left: -8, top: 8 },
      c2: { right: -4, bottom: 14 },
    },
    type: {
      right: 2,
      bottom: -14,
      size: 1,
      tilt: 0,
      outline: { x: -4, y: -3 },
      echo: false,
      shape: null,
    },
  };
}

/** FNV-1a into mulberry32: a small repeatable sequence per seed and picture. */
function dealer(key: string) {
  let state = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) state = Math.imul(state ^ key.charCodeAt(i), 0x01000193);
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  /** A number from `min` to `max`, to one decimal. */
  const num = (min: number, max: number) => Math.round((min + next() * (max - min)) * 10) / 10;
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const pick = <T>(list: readonly T[]) => list[int(0, list.length - 1)]!;
  const times = <T>(count: number, make: (i: number) => T) =>
    Array.from({ length: count }, (_, i) => make(i));
  return { num, int, pick, times };
}
type Deal = ReturnType<typeof dealer>;

/**
 * The `translate` that puts the stack at `at` (pixels from the middle of the
 * picture, before the tilt), in % of the picture. CSS moves it in its own turned
 * plane (`rotateZ` then `translate`), so each turn needs its own.
 */
function hold(at: Point, yaw: number, box: { w: number; h: number }): Point {
  const r = (-yaw * Math.PI) / 180;
  const x = at.x * Math.cos(r) - at.y * Math.sin(r);
  const y = at.x * Math.sin(r) + at.y * Math.cos(r);
  return {
    x: Math.round((x / box.w) * 1000) / 10,
    y: Math.round((y / box.h) * 1000) / 10,
  };
}

function exploded({ num, int, pick, times }: Deal): HeroGeometry['exploded'] {
  const yaw = pick([-1, 1]) * num(24, 50);
  const gap = num(22, 34);
  const plate = () => ({ dx: num(-5, 5), dy: num(-5, 5) });
  const patterns = pick<Pattern[]>([
    ['grid', 'tiles', 'bars'],
    ['grid', 'bars', 'tiles'],
    ['tiles', 'grid', 'bars'],
    ['tiles', 'bars', 'grid'],
    ['bars', 'grid', 'tiles'],
    ['bars', 'tiles', 'grid'],
  ]);
  const cols = int(1, 4);
  const a = int(6, 40);
  return {
    yaw,
    tilt: num(54, 66),
    gap,
    open: Math.round((gap + 36) * 10) / 10,
    width: num(40, 56),
    height: num(44, 62),
    // Against a phone's and a laptop's picture: centred on the phone, and from
    // `lg` in the middle of the half the veil leaves free.
    base: hold({ x: 8, y: 16 }, yaw, { w: 390, h: 352 }),
    lg: hold({ x: 170, y: 16 }, yaw, { w: 1112, h: 440 }),
    bottom: plate(),
    middle: times(3, (i) => ({ ...plate(), pattern: patterns[i]! })),
    top: plate(),
    cell: int(10, 22),
    cols,
    tiles: cols * int(1, 3),
    bars: { a, b: a + int(14, 44), width: int(1, 4) },
  };
}

function horizon({ num, int, times }: Deal): HeroGeometry['horizon'] {
  const peaks = int(5, 9);
  return {
    sunX: num(66, 82),
    sunTop: num(10, 30),
    sunSize: num(22, 42),
    cell: int(40, 88),
    angle: num(56, 68),
    floor: num(58, 76),
    // Highs and lows in turn, across the whole width.
    ridge: times(peaks, (i) => ({
      x: Math.round(((i + 0.5) / peaks) * 1000) / 10,
      y: i % 2 ? num(45, 85) : num(0, 45),
    })),
    ridgeHeight: num(26, 44),
  };
}

function orbits({ num, int, pick, times }: Deal): HeroGeometry['orbits'] {
  const cx = num(440, 490);
  const cy = num(180, 220);
  return {
    cx,
    cy,
    core: num(16, 36),
    rings: times(int(2, 4), () => {
      const rx = num(90, 200);
      const ry = num(40, 190);
      return {
        rx,
        ry,
        tilt: num(-60, 60),
        line: pick(['solid', 'dashed', 'faint'] as const),
        turn: pick([-1, 1]) * num(25, 75),
        dots: times(int(1, 3), () => {
          const angle = num(0, Math.PI * 2);
          return {
            x: Math.round((cx + rx * Math.cos(angle)) * 10) / 10,
            y: Math.round((cy + ry * Math.sin(angle)) * 10) / 10,
            r: num(3, 7),
          };
        }),
      };
    }),
  };
}

function mesh({ num, int, times }: Deal): HeroGeometry['mesh'] {
  return {
    b1: { size: num(42, 62), right: num(-16, 6), top: num(-30, -4) },
    b2: { size: num(38, 58), right: num(4, 36), bottom: num(-38, -12) },
    b3: { size: num(24, 42), left: num(45, 68), top: num(0, 44) },
    shift: int(0, 2),
    card: { right: num(5, 14), top: num(9, 28), width: num(30, 44) },
    rows: times(int(3, 5), () => int(34, 94)),
  };
}

function terrain({ num, int, times }: Deal, seed: number): HeroGeometry['terrain'] {
  const count = int(3, 5);
  const pins = times(count, (i) => ({
    // Right of the veil, and still on a phone's narrower crop of the picture.
    x: Math.round(385 + (i * 125) / (count - 1) + num(-8, 8)),
    y: int(130, 280),
  }));
  const hub = pins[int(1, count - 2)]!;
  return {
    seed: Math.abs(Math.trunc(seed)),
    fx: Math.round(num(7, 20)) / 1000,
    fy: Math.round(num(12, 30)) / 1000,
    surface: num(7, 12),
    azimuth: int(200, 300),
    pins,
    wires: [
      pins.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' '),
      `M${hub.x} ${hub.y} L${hub.x + int(40, 90)} ${hub.y - int(50, 90)}`,
    ],
  };
}

function device({ num, int, pick, times }: Deal): HeroGeometry['device'] {
  const layout = pick(['sidebar', 'topbar', 'split'] as const);
  const count = int(2, 4);
  let panels: Panel[];
  if (layout === 'sidebar') {
    const side = int(16, 30);
    const h = 84 / count;
    panels = [
      { x: 4, y: 6, w: side, h: 88 },
      ...times(count, (i) => ({
        x: side + 8,
        y: Math.round(6 + i * (h + 4 / (count - 1))),
        w: int(30, 88 - side),
        h: Math.round(h),
      })),
    ];
  } else if (layout === 'topbar') {
    const w = Math.floor((92 - (count - 1) * 3) / count);
    panels = [
      { x: 4, y: 6, w: 92, h: int(10, 18) },
      ...times(count, (i) => ({ x: 4 + i * (w + 3), y: 30, w, h: int(24, 62) })),
    ];
  } else {
    const left = int(34, 60);
    const h = Math.floor((88 - (count - 1) * 4) / count);
    panels = [
      { x: 4, y: 6, w: left, h: 88 },
      ...times(count, (i) => ({ x: left + 8, y: 6 + i * (h + 4), w: 88 - left, h })),
    ];
  }
  return {
    // Wide screens only: a taller one runs out of the bottom of the hero.
    aspect: pick(['16 / 10', '16 / 9', '2 / 1'] as const),
    width: num(40, 50),
    right: num(5, 10),
    top: num(9, 15),
    from: int(0, 359),
    at: { x: int(25, 80), y: int(25, 80) },
    shift: int(0, 3),
    layout,
    panels,
    // One near the top and one near the bottom, so they never meet on a phone.
    c1: { left: num(45, 65), top: num(-12, 8) },
    c2: { right: num(-6, 12), bottom: num(-4, 12) },
  };
}

function type({ num, pick }: Deal): HeroGeometry['type'] {
  return {
    right: num(0, 14),
    bottom: num(-20, -6),
    size: Math.round(num(85, 112)) / 100,
    tilt: num(-10, 10),
    outline: { x: pick([-1, 1]) * num(3, 8), y: pick([-1, 1]) * num(2, 7) },
    echo: pick([true, false]),
    shape: {
      kind: pick(['disc', 'ring', 'bars', 'dots'] as const),
      right: num(2, 28),
      top: num(6, 36),
      size: num(22, 40),
    },
  };
}

export function heroGeometry(seed?: number): HeroGeometry {
  if (seed === undefined || !Number.isFinite(seed)) return authored();
  // One sequence per picture: a new detail in one leaves the others as they are.
  const deal = (kind: string) => dealer(`${kind}:${seed}`);
  return {
    exploded: exploded(deal('exploded')),
    horizon: horizon(deal('horizon')),
    orbits: orbits(deal('orbits')),
    mesh: mesh(deal('mesh')),
    terrain: terrain(deal('terrain'), seed),
    device: device(deal('device')),
    type: type(deal('type')),
  };
}
