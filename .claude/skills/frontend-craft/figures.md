# Drawing a product's own figures

A figure is a picture drawn in code (SVG or CSS) of something only this product
has: its route, its queue, its week, its pieces. It goes in the hero's `graphic`
slot, in an empty state or beside an explanation. If it could illustrate any
product, do not draw it.

## 1. Draw the resting pose first

Compose the still frame before anything moves. It is what people see with reduced
motion, without script, on paper and in a screenshot, so it is complete: nothing
waits outside the frame, nothing is half faded, the subject is clear.

## 2. Readable at 240 px

Set a `viewBox`, no fixed size, and look at it 240 px wide.

- About seven shapes or groups. A crowd reads as noise: draw three rows, not
  thirty.
- Nothing that matters is thinner than 1.5 px or smaller than 6 px at that width.
  `vector-effect="non-scaling-stroke"` keeps a line its width.
- One thing is bigger or in front. The eye needs a place to start.

## 3. One accent

Everything is neutral (`fill-card`, `fill-muted`, `stroke-border`,
`stroke-muted-foreground`, `currentColor`) except the one part the figure is
about, in `primary`. Tokens only: a literal colour does not follow the DNA or the
theme. `success`, `warning` and `destructive` mean a state, and only that.

## 4. No words inside the drawing

Text in a drawing is not translated, does not grow with the reader's settings and
shrinks to nothing on a phone. Put it beside, in HTML.

- Decoration: `aria-hidden="true"` and `focusable="false"`.
- It tells something: `role="img"` with an `aria-label`, and the same fact in the
  text of the page.

## 5. Movement is clamped

Motion is small changes around the resting pose, and nothing leaves the frame.

- Clamp what follows the pointer or the scroll, so a far pointer or a narrow
  window cannot pull the figure apart:
  `const x = Math.min(1, Math.max(-1, raw)) * 4; // viewBox units`
- Move with `transform` and `opacity` (`MOTION-5`). To turn a part about its own
  centre, give it `transform-box: fill-box; transform-origin: center`.
- Only when motion is welcome (`motion-safe:`, or
  `matchMedia('(prefers-reduced-motion: no-preference)')`), and one moving figure
  per page (`MOTION-3`). Movement that lasts over five seconds needs a pause
  control (`MOTION-4`).

## 6. A loop sleeps off screen

A loop that nobody sees still spends battery. Stop it, do not only skip the
drawing: pause the CSS animation, or cancel the next frame. Undo both on the way
out (`createDisposer`, see `CLAUDE.md`).

```ts
const d = createDisposer();
let frame = 0;
let seen = false;
const stop = () => cancelAnimationFrame(frame);
const tick = (time: number) => {
  draw(time);
  frame = requestAnimationFrame(tick);
};
const update = () => {
  stop();
  if (seen && !document.hidden) frame = requestAnimationFrame(tick);
};
const watch = new IntersectionObserver(([entry]) => {
  seen = entry?.isIntersecting ?? false;
  update();
});
watch.observe(figure);
d.on(document, 'visibilitychange', update);
d.add(() => watch.disconnect());
d.add(stop);
return d.dispose;
```

For CSS, the same observer sets `figure.style.setProperty('--run', seen ?
'running' : 'paused')`, and the animation reads `animation-play-state: var(--run)`.

A static page has a small budget (`performance-budgets.json`): prefer CSS, then a
few lines of inline script, and an island last.

## Before you hand it over

Look at it, do not only read it:

- light and dark: the neutrals still separate from the page, the accent still
  leads;
- 240 px wide, then the page at 390 and 1440 px;
- reduced motion on: the resting pose alone says it.
