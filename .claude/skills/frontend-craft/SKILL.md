---
name: frontend-craft
description: The craft floor for any UI code written in this project (pages, layouts, components, islands): tokens only, every state designed, one clear hierarchy, and none of the looks that make generated sites interchangeable. Use whenever you write or restyle markup, CSS classes or React components.
---

# Frontend craft

Before writing UI, read `DESIGN.md` (tokens, the direction's do's and
don'ts, the voice) and the approved spec for the page in `docs/design/`.
They are the contract. If the page has no approved spec and you are changing
what it looks like, stop: that needs a design round first (`/design`).

## Tokens only

The design DNA reaches only what goes through tokens. A literal escapes it,
and breaks dark mode.

- Colour: `bg-primary`, `text-foreground`, `text-muted-foreground`,
  `border-border`, `bg-card`, `bg-muted`, `bg-highlight`, `bg-brand-2`,
  `bg-brand-3`, and the status tokens `success`, `warning`, `destructive`
  (each with its `-foreground`). Never `bg-[#…]`, `text-[oklch(…)]`, inline
  `style` colours, or Tailwind's stock palette (`bg-blue-500`, `text-gray-600`).
- Type: `font-display`, `font-sans`, `font-mono`; sizes from the scale
  (`text-sm` … `text-7xl`). No `text-[13px]`. Prefer the roles:
  `type-display`, `type-headline`, `type-title`, `type-body`, `type-label`.
- Shape and depth: `rounded-*` and `shadow-*` from the theme. No pixel radii.
  Surfaces by tier: `bg-surface-container-low` for cards and panels,
  `-high` for what floats over them (`bg-popover` is already there).
- States: `state-layer` on anything pressable (hover, focus and press as a
  veil of the content colour), never `hover:bg-primary/90`; disabled is
  `disabled:opacity-(--state-disabled)`.
- Layout by device class: `medium:`, `expanded:`, `large:`, `extra-large:`
  (600 / 840 / 1200 / 1600 px) beside Tailwind's `sm:` … `2xl:`.
- Space: the spacing scale (`p-4`, `gap-6`); it follows `--spacing`.
- Motion: the role tokens, never a number. A press `duration-(--duration-press)`,
  a tooltip `--duration-tooltip`, a menu or popover `--duration-menu`, a
  dialog or sheet `--duration-dialog`, exits
  `data-[ending-style]:duration-(--duration-exit)`. Curves: `ease-out` to
  enter and leave, `ease-in-out` to move on screen, `ease-drawer` for
  sheets; `ease-(--ease-enter)` (the DNA's own curve, which may overshoot)
  only on hover and first entrances. See "Motion" below.

`npm run design:slop` finds what escaped. Errors are blocking; fix warnings
in the files you touch. Taste suggestions (`SLOP-14`) are opinion: change
them or keep them on purpose; a project can switch them off in
`design/slop.json`.

## Motion

Ask first whether it should move at all (`MOTION-6`): what people do often,
or by keyboard, does not animate. Then:

- Name the properties: `transition-colors`, `transition-opacity`,
  `transition-[opacity,scale]`. Never `transition-all` (`MOTION-5`). In
  Tailwind v4, `scale-*`, `translate-*` and `rotate-*` set the `scale`,
  `translate` and `rotate` properties: `transition-[transform]` does not
  animate them; `transition-transform` does.
- Base UI popups: `origin-[var(--transform-origin)]`, then
  `data-[starting-style]:opacity-0 data-[starting-style]:scale-95` and the
  same for `data-[ending-style]`. Never from `scale-0` (`MOTION-7`). Outside
  Base UI, `@starting-style` does the same for an element that appears.
- A pressed button scales to `active:scale-[0.97]` over
  `--duration-press` (the shared `Button` already does).
- Transitions, not `@keyframes`, for anything a person can reverse midway:
  a transition turns back from where it is (`MOTION-8`). Keyframes are for
  loops and one-off moments.
- Hover that moves something lives in `hover:` (Tailwind v4 gates it to
  devices that hover) or in `@media (hover: hover) and (pointer: fine)`.
  Move a child (the arrow), not the target under the pointer (`MOTION-9`).
- Lists that enter at once: 30–80 ms between items, about six at most, and
  everything usable while it moves (`MOTION-10`).
- Something to drag or swipe: use `Sheet`, which follows the finger and
  answers a flick, before writing a gesture by hand (`MOTION-11`).
- React islands: `motion/react` with `LazyMotion` and `domAnimation`, the
  DNA's spring from `DESIGN.md` (never bounce on menus or dialogs), and
  `MotionConfig reducedMotion="user"`.
- Reduced motion removes movement, not feedback: keep fades and colour, and
  nothing that animates in may stay hidden when its animation is off
  (`MOTION-4`). `motion-safe:` on anything that travels.

`design:slop` flags `transition-all`, `ease-in`, `scale(0)`, transitions
over 400 ms outside dialogs, sheets and toasts, layout transitions, ungated
hover movement and `transition-[transform]` beside v4 transform classes.

## Every state, every width, both themes

For each component you build or change, design and check: default, hover,
`focus-visible`, active, disabled, loading, empty, error, success. At 390 px
and at 1440 px. In light and in dark. Targets at least 24 px, and 44 px for
the main controls on a phone.

Check the task identified in the spec with real product content. Put the
entry point for that task where people encounter it in the intended reading
and keyboard order. Keep actions, labels and section boundaries that help
people orient or act.

## Hierarchy

- One primary action per view. Secondary actions look secondary.
- Text 16 px or more, 45–75 characters per line, steps of the type scale only.
- Headings in order (one `h1`). Space groups things before borders do.

## Spend boldness in one place

The direction's character lives in a few decisions (the display face at
size, the one colour, the product's own idea). Everything else stays quiet.
Ask: **would I have produced this for any similar prompt?** If yes, it is
generic: find what only this product has (its data, its place, its promise)
and make that the visual idea.

To draw it (the product's own figure, in SVG or CSS), follow
[figures.md](figures.md).

## What generated sites share (avoid unless the spec asks for it)

- Purple-to-pink or purple-to-blue gradients; glassmorphism by default.
  Glass is the `.glass` class on chrome only (header, menus, dialogs), never
  `bg-white/10 backdrop-blur` on content (`GLASS-*` in the playbook).
- A copy of a major design system: its font, signature hue and signature
  shape together (Carbon's Plex with its blue and square corners, Material's
  Roboto with purple pills). Borrow their rules, not their face.
- Inter, Roboto, Arial, Poppins, Space Grotesk, Geist, Plus Jakarta Sans as the main face.
- Three identical rounded cards with an icon each, centred under a centred hero.
- An all-caps tracked label above every heading.
- Emoji as icons (use `lucide-react`, `aria-hidden` when decorative).
- Invented numbers, testimonials, customer logos; "Unlock the power of…",
  "seamless", "al siguiente nivel". Say what the product does, for whom.
- Cream background + serif + terracotta; near-black + acid green. They are
  the new defaults, not a way out of them.

## Astro islands

Static by default. Interactive parts are islands with `client:visible` or
`client:idle`; compound components (Dialog, Tabs) live in one island file.
Clean up listeners with `createDisposer()` (see `CLAUDE.md`).

## Before you hand off

```bash
npm run design:slop            # 0 errors
npm run build && npm run preview &
npm run design:review -- --pages /the-page/   # deterministic lint + screenshots
```

Look at the screenshots yourself. Then the `design-review` skill (and the
`momo` critic) for a second pair of eyes.
