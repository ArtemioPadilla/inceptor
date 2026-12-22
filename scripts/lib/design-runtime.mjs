/**
 * The runtime half of the design review (`npm run design:review`): what only
 * exists with motion allowed, and what a screenshot cannot show.
 *
 * - `lintRuntime` is a pure function over what the browser reported while the
 *   page loaded and scrolled: console errors, failed requests, broken images,
 *   third-party hosts, and whether each WebGL scene drew something.
 * - `lintScroll` does the same for scenes tied to the scroll (`--scroll`).
 * - `canvasStats` answers "is this picture blank?" from its pixels.
 * - `readStamp` records which commit a review looked at, so a critique of old
 *   screenshots is not taken for a critique of the current code.
 */
import { execFileSync } from 'node:child_process';

/** Hosts the scaffold calls on purpose (the dashboard demo's live data). */
export const DEFAULT_ALLOWED_HOSTS = ['api.github.com'];

/**
 * A drawn scene covers 17-18% of its picture in 129-160 colours (Hero3D, light
 * and dark); a blank canvas measures 0% and 1. The limits sit far from both.
 */
export const CANVAS_MIN_DIFF_SHARE = 0.004;
export const CANVAS_MIN_COLORS = 3;

/**
 * Share of pixels that differ from the top-left one, and how many colours
 * there are (4 bits per channel). `data` is RGBA, as ImageData gives it.
 */
export function canvasStats(data) {
  let diff = 0;
  const colors = new Set();
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    if (Math.abs(r - data[0]) + Math.abs(g - data[1]) + Math.abs(b - data[2]) > 14) diff++;
    colors.add(((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4));
  }
  return { diffShare: data.length ? diff / (data.length / 4) : 0, colors: colors.size };
}

const hostOf = (url) => {
  try {
    const u = new URL(url);
    return /^https?:$/.test(u.protocol) ? u : null;
  } catch {
    return null;
  }
};

/** Turn what the browser reported into findings. */
export function lintRuntime(sample, { allowHosts = DEFAULT_ALLOWED_HOSTS } = {}) {
  const findings = [];
  const add = (severity, rule, message) => findings.push({ severity, rule, message });
  const isOwn = (url) => {
    const u = hostOf(url);
    return !u || u.origin === sample.origin;
  };

  sample.scenes.forEach((scene, i) => {
    const which = sample.scenes.length > 1 ? `scene ${i + 1}` : 'the scene';
    if (!sample.webgl) {
      add('warn', 'canvas-unchecked', `This browser has no WebGL: ${which} was not checked.`);
    } else if (!scene.found) {
      add('error', 'canvas-missing', `With motion allowed, ${which} never got a drawn canvas.`);
    } else if (scene.diffShare < CANVAS_MIN_DIFF_SHARE || scene.colors < CANVAS_MIN_COLORS) {
      add(
        'error',
        'canvas-blank',
        `The canvas of ${which} is blank: ${(scene.diffShare * 100).toFixed(1)}% of its pixels differ, ${scene.colors} colour(s).`,
      );
    }
  });

  for (const text of new Set(sample.consoleErrors)) {
    if (/^Failed to load resource/.test(text)) continue; // the request below says which
    const outside = (text.match(/https?:\/\/[^\s'")]+/g) ?? []).some((url) => !isOwn(url));
    add(outside ? 'warn' : 'error', 'console-error', `Console error: ${text.slice(0, 300)}`);
  }

  const failed = new Set();
  const hosts = new Set();
  for (const r of sample.requests) {
    const own = isOwn(r.url);
    if (!own) hosts.add(hostOf(r.url).hostname);
    // Aborted: the page itself cancelled it (a navigation, a superseded fetch).
    const bad = r.failure ? !/ERR_ABORTED/.test(r.failure) : r.status >= 400;
    if (!bad || failed.has(r.url)) continue;
    failed.add(r.url);
    add(
      own ? 'error' : 'warn',
      'request-failed',
      `${r.failure ?? `HTTP ${r.status}`}: ${r.url.slice(0, 200)}`,
    );
  }
  for (const host of hosts) {
    if (allowHosts.includes(host)) continue;
    add(
      'warn',
      'third-party',
      `The page calls ${host}. If that is on purpose, pass --allow-hosts; otherwise self-host it.`,
    );
  }
  for (const src of sample.brokenImages) add('error', 'broken-image', `Broken image: ${src}`);

  return { metrics: { scenes: sample.scenes.length, requests: sample.requests.length }, findings };
}

/**
 * A scroll-driven scene (`[data-scroll-scene]`) at five points of its way
 * through the screen. Each stop lists the progress of its scroll-linked
 * animations, so "nothing moved" is read from the animation, not guessed from
 * pixels that shift as the page scrolls.
 */
export const SCROLL_MIN_MOMENTS = 3;

export function lintScroll(sample) {
  const findings = [];
  sample.scenes.forEach((scene, i) => {
    if (scene.still) return; // the DNA's `still` motion turned it off on purpose
    const which = sample.scenes.length > 1 ? `Scene ${i + 1}` : 'The scene';
    if (!sample.supported) {
      findings.push({
        severity: 'warn',
        rule: 'scroll-unchecked',
        message: `This browser has no scroll timelines: ${which.toLowerCase()} was not checked.`,
      });
      return;
    }
    const moments = new Set(scene.stops.map((s) => s.map((p) => Number(p).toFixed(2)).join())).size;
    if (scene.stops.every((s) => s.length === 0)) {
      findings.push({
        severity: 'error',
        rule: 'scroll-dead',
        message: `${which} has no animation tied to the scroll.`,
      });
    } else if (moments < SCROLL_MIN_MOMENTS) {
      findings.push({
        severity: 'warn',
        rule: 'scroll-stuck',
        message: `${which} shows only ${moments} different moment(s) in ${scene.stops.length} stops: widen its animation-range.`,
      });
    }
  });
  if (sample.overflowX > 0) {
    findings.push({
      severity: 'error',
      rule: 'overflow-x',
      message: `The page scrolls sideways by ${sample.overflowX}px at this size.`,
    });
  }
  return { metrics: { scenes: sample.scenes.length }, findings };
}

/** The checkout's commit and state when the review ran. The served build is the caller's job. */
export function readStamp(now = new Date(), cwd = process.cwd()) {
  const git = (...args) => {
    try {
      return execFileSync('git', args, {
        cwd,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim();
    } catch {
      return null;
    }
  };
  const commit = git('rev-parse', 'HEAD');
  const status = commit === null ? null : git('status', '--porcelain');
  return { commit, dirty: status === null ? null : status !== '', createdAt: now.toISOString() };
}
