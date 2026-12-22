import * as React from 'react';

import { createDisposer } from '@/lib/disposer';
import ErrorBoundary from './ErrorBoundary';

/**
 * Hero3D: the exploded product view in WebGL (three.js), for the `scene3d`
 * hero of HeroMedia.
 *
 * Cost control, because three.js is the heaviest thing a landing can load:
 *  - hydrated `client:visible`, and `three` is a dynamic import inside the
 *    effect, so it is never in a page's static JS (scripts/check-budgets.mjs);
 *  - nothing loads for people who ask for reduced motion, without WebGL, or
 *    when the CPU would draw it (17 fps at best, measured; 8 on a dense
 *    screen): the CSS exploded view underneath stays as the picture;
 *  - once a frame is drawn, the hero section gets `data-webgl="on"` and
 *    HeroMedia hides that CSS view, so there is one picture at a time;
 *  - the loop pauses when the hero scrolls out of view or the tab is hidden;
 *  - everything (renderer, geometries, observers, listeners) is released on
 *    unmount (createDisposer).
 * Colours are the design tokens, resolved at mount, so it follows the hue and
 * the theme; a theme change re-reads them.
 */
const LAYERS = 5;

/**
 * A design token as 0xRRGGBB. The browser resolves `var(--x)` (including
 * light-dark() and color-mix()) on a probe element; the canvas then converts
 * whatever syntax it returns (oklch, color(srgb …)) to bytes.
 */
function tokenToHex(host: HTMLElement, token: string, fallback: number): number {
  const probe = document.createElement('span');
  probe.style.color = `var(${token})`;
  host.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || !resolved) return fallback;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = resolved;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  return a ? ((r ?? 0) << 16) | ((g ?? 0) << 8) | (b ?? 0) : fallback;
}

/**
 * Is there no GPU behind WebGL? "Has WebGL" does not mean "moves it well": a
 * remote desktop or a machine without drivers draws every frame on the CPU.
 * A browser that hides the name gets the scene, as before.
 * `window.__forceWebgl` draws anyway: the review and CI browsers have no GPU.
 */
function drawnBySoftware(): boolean {
  if ((window as Window & { __forceWebgl?: boolean }).__forceWebgl) return false;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext(); // browsers allow only a few at a time
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}

function Hero3DInner() {
  const host = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (drawnBySoftware()) return;
    const d = createDisposer();
    let cancelled = false;
    d.add(() => {
      cancelled = true;
    });

    void import('three').then((THREE) => {
      if (cancelled) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        return; // no WebGL: the CSS exploded view stays
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.domElement.setAttribute('aria-hidden', 'true');
      renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(7, 6.5, 9);
      camera.lookAt(0, 0.1, 0); // centred: the widest spread still fits the frame
      scene.add(new THREE.AmbientLight(0xffffff, 1.2));
      const sun = new THREE.DirectionalLight(0xffffff, 2);
      sun.position.set(4, 8, 5);
      scene.add(sun);

      const group = new THREE.Group();
      scene.add(group);
      const disposables: { dispose(): void }[] = [];
      const plates: {
        mesh: InstanceType<typeof THREE.Mesh>;
        edges: InstanceType<typeof THREE.LineSegments>;
      }[] = [];
      const geo = new THREE.BoxGeometry(4, 0.12, 4);
      const edgeGeo = new THREE.EdgesGeometry(geo);
      disposables.push(geo, edgeGeo);
      for (let i = 0; i < LAYERS; i++) {
        const mat = new THREE.MeshStandardMaterial({
          transparent: true,
          opacity: i === LAYERS - 1 ? 0.35 : 0.92,
          roughness: 0.5,
          metalness: 0.1,
        });
        const edgeMat = new THREE.LineBasicMaterial();
        disposables.push(mat, edgeMat);
        const mesh = new THREE.Mesh(geo, mat);
        const edges = new THREE.LineSegments(edgeGeo, edgeMat);
        mesh.add(edges);
        group.add(mesh);
        plates.push({ mesh, edges });
      }

      const paint = () => {
        const ink = tokenToHex(el, '--primary', 0x3b82f6);
        const soft = tokenToHex(el, '--brand-2', 0x93c5fd);
        const deep = tokenToHex(el, '--brand-3', 0x1e3a8a);
        const line = tokenToHex(el, '--foreground', 0xffffff);
        const tones = [deep, ink, soft, ink, soft];
        plates.forEach(({ mesh, edges }, i) => {
          (mesh.material as InstanceType<typeof THREE.MeshStandardMaterial>).color.setHex(
            tones[i] ?? ink,
          );
          (edges.material as InstanceType<typeof THREE.LineBasicMaterial>).color.setHex(line);
        });
      };
      paint();
      const mo = new MutationObserver(paint); // theme toggle flips <html class="dark">
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      d.add(() => mo.disconnect());

      const size = () => {
        const { clientWidth: w, clientHeight: h } = el;
        renderer.setSize(w, h, false);
        camera.aspect = w / Math.max(h, 1);
        // Keep the object on the right half on wide screens, centred on a phone.
        camera.setViewOffset(w, h, w > 900 ? -w * 0.16 : 0, 0, w, h);
        camera.updateProjectionMatrix();
      };
      size();
      const ro = new ResizeObserver(size);
      ro.observe(el);
      d.add(() => ro.disconnect());

      let px = 0;
      let py = 0;
      d.on(window, 'pointermove', (e) => {
        px = (e.clientX / window.innerWidth - 0.5) * 2;
        py = (e.clientY / window.innerHeight - 0.5) * 2;
      });

      let visible = true;
      const io = new IntersectionObserver(([entry]) => {
        visible = entry?.isIntersecting ?? true;
      });
      io.observe(el);
      d.add(() => io.disconnect());

      // The CSS exploded view leaves only when there is a frame to replace it,
      // and comes back if the GPU drops the context.
      const section = el.closest<HTMLElement>('.hm');
      const showCssView = () => {
        if (section) delete section.dataset.webgl;
      };
      d.on(renderer.domElement, 'webglcontextlost', showCssView);
      d.add(showCssView);

      let raf = 0;
      const clock = new THREE.Clock();
      const frame = () => {
        raf = requestAnimationFrame(frame);
        if (!visible || document.hidden) return;
        const t = clock.getElapsedTime();
        const gap = 0.35 + (Math.sin(t * 0.9) * 0.5 + 0.5) * 0.7;
        plates.forEach(({ mesh }, i) => {
          mesh.position.y = (i - (LAYERS - 1) / 2) * gap;
        });
        group.rotation.y += (-0.6 + px * 0.35 - group.rotation.y) * 0.04 + 0.0025;
        group.rotation.x += (py * 0.12 - group.rotation.x) * 0.05;
        renderer.render(scene, camera);
        if (section && !section.dataset.webgl && !renderer.getContext().isContextLost()) {
          section.dataset.webgl = 'on';
        }
      };
      frame();
      d.add(() => cancelAnimationFrame(raf));
      d.add(() => {
        disposables.forEach((x) => x.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      });
    });

    return d.dispose;
  }, []);

  return <div ref={host} className="absolute inset-0" />;
}

export default function Hero3D() {
  return (
    <ErrorBoundary name="Hero3D">
      <Hero3DInner />
    </ErrorBoundary>
  );
}
