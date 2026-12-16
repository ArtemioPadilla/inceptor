---
# proposed | approved. Only a human sets `approved`; centinela reads this line.
status: approved
approved: 2026-12-16 by the owner in chat ("Go")
date: 2026-12-16
scope: Inceptor home page, EN `src/pages/index.astro` and ES twin `src/pages/es/index.astro` (issue #340, remaining item)
sketches: docs/design/sketches/inceptor-home
---

# Design: Inceptor home page

## Intent

Inceptor is an Astro + React starter: one scaffold, an issue-to-merge loop run by agents (prometeo, forja, centinela), and a design system that gives every generated project its own DNA so it does not look like the template. Visitors are developers and technical founders deciding whether to start a project with it. They should run `npm create inceptor-app` or open the quick start. Today's home is itself the generic look the product promises to avoid (emerald glow, grid, rounded cards, centred hero); the redesign must prove the claim by being specific.

Product profile (8 lines):

1. Users: developers and small teams, expert.
2. Job: decide to adopt, copy the command, read the quick start.
3. Frequency: one visit, then docs.
4. Content: showcase plus a little reading; no forms.
5. Register: rigorous, a little witty; trusted.
6. Constraints: `docs/foundation/brand.md` is a template, so no brand rules bind this page; EN and ES pair; 6 kB static-JS cap.
7. Peers: dev-tool landings (dark, gradient, three feature cards). Differ on purpose.
8. Own idea: see below.

## Directions considered

All three share the same copy and sample items; each is built on one dealt DNA and one composition. DNA and composition are separable axes (`--set composition=...`), so the owner can mix them. Fonts in the sketches are system fallbacks (the DNA's fonts are in `dna-options.html`); apart from that, tokens follow the DNA.

| Direction | Axis it explores | Strength | Cost |
| --------- | ---------------- | -------- | ---- |
| A · Specimen wall (`a-specimen-wall.html`), DNA A swiss, IBM Plex, sharp, flat, `stack` | Product-first: the proof is the page. Hero beside four live look tiles, then a wall of eight (of 19) directions rendering the same card. | Shows "does not look like the template" in one glance; calm, legible, cheapest to build (flat, no motion); safest for adoption. | Least expressive itself; Swiss is a well-known register, so the page leans on the wall to be memorable. |
| B · Loop terminal (`b-loop-terminal.html`), DNA C terminal, mono, hard depth, grid, `timeline` | Process-first: the command line and the agent loop lead; a vertical rail for the four steps. | Speaks directly to devtool audience; real commands as the hero (copyable); fits the loop story. | Closest to the dev-tool trope; mono display type is weaker for ES copy length; the looks wall drops lower, so the core idea is below the fold. Seed's amber hue is cautious on light (kept at 4.5:1 by the engine). |
| C · Poster scroller (`c-poster-scroller.html`), DNA B poster, Bricolage, hard offset shadows, grain, `scroller` | Loud graphic: one giant headline, directions in a snap-scrolling row. | Most memorable and least like any starter; the horizontal row suits a "flip through the looks" metaphor. | Poster is "not for dense tools and long reading"; the home is mostly short copy so it holds, but docs pages will feel a step removed; scroller needs a labelled region and keyboard focus; `lively` motion needs a reduced-motion path. |

Rendered at 1280 and 390 px in light only (see Open items). In the screenshots the hero fades in by design (0.4 s ease-out, off under reduced motion).

## Chosen direction

**A · Specimen wall**, with B's copyable command block, chosen by the owner on 2026-12-16.
Decisions:

1. Direction: A (swiss DNA, `stack`), plus the `npm create inceptor-app` block from B.
2. H1: "One scaffold. Every product looks like itself." / ES "Un andamio. Cada producto con su propia cara."
3. DNA scope: **site-wide** (the site becomes a project built from the scaffold). The scaffold's
   base tokens in `global.css` stay as they are for generated projects; the DNA lives in the
   managed block, which `init` replaces with each project's own.
4. Looks wall: **four tiles on the home**, the rest at `/looks`.
5. Numbers strip: **cut to "0 KB JS by default" and one count**.

Recommendation at the time of the round: **A · Specimen wall**, with one borrow from B (the copyable command block as the secondary hero element). Reason: the product's claim is that projects differ from the template; A puts eight directions on the first scroll and spends no JS, no motion and no new assets, so it fits the 5.9 of 6 kB budget and stays easy to translate. C is the bolder fallback if the owner wants the site itself to be a showpiece. B is the weakest fit: it is the look a thousand devtool pages already have.

## Design DNA

Options dealt with `npm run design:dna -- --options 3 --directions swiss,terminal,poster --seed inceptor-home --specimen docs/design/sketches/inceptor-home/dna-options.html` (contrast checked by the engine, both themes). Alternative: keep the scaffold's own look but only change the composition; not dealt, since the point of the page is to show a DNA.

- A (recommended): direction `swiss`, seed `inceptor-home`, hue 230. Axes: pairing `plex` · scale `balanced` · shape `sharp` · depth `flat` · density `compact` · motion `still` · neutral `pure` · texture `none` · harmony `complementary` · hero `horizon` · composition `stack`. Apply: `npm run design:dna -- --direction swiss --seed "inceptor-home" --write` (add `--set hero=type --set composition=bento` if the owner picks the wall with a bento grid).
- B: direction `poster`, seed `inceptor-home#2`, hue 330. Axes: pairing `bricolage-hanken` · scale `poster` · shape `sharp` · depth `hard` · density `regular` · motion `lively` · neutral `pure` · texture `grain` · harmony `complementary` · hero `type` · composition `scroller`. Apply: `npm run design:dna -- --direction poster --seed "inceptor-home#2" --write`
- C: direction `terminal`, seed `inceptor-home#4`, hue 70. Axes: pairing `terminal` · scale `tight` · shape `sharp` · depth `hard` · density `compact` · motion `still` · neutral `pure` · texture `grid` · harmony `monochrome` · hero `horizon` · composition `timeline`. Apply: `npm run design:dna -- --direction terminal --seed "inceptor-home#4" --write`

Letter mapping note: the specimen labels options A, B, C in the order swiss, poster, terminal; the sketch files are named A specimen wall (swiss), B loop terminal (terminal), C poster scroller (poster). To avoid confusion: **sketch letter, not specimen letter, is the stable ID** here, and each sketch names its DNA in its first line.

Important: applying a DNA with `--write` changes the global tokens of the whole site (docs, gallery, blog), not only the home. That is a scope decision for the owner (question 3).

## Palette

Tokens come from the applied DNA (never hex in components). Sketch palettes are approximations: A hue 230 blue on pure neutrals, B hue 70 amber on warm paper (dark `#14161a`), C hue 330 magenta on white. Primary carries white text in light and a near-black text in dark. Status colours stay `success` / `warning` / `destructive`. The current emerald glow, `glow-emerald` and `bg-grid` page effects go away unless the DNA's texture axis supplies them. Tile accents in the looks wall are decorative samples; meaning is never carried by colour alone (each tile has a name label).

## Type

Per the DNA: A IBM Plex Sans + Plex Mono; B Bricolage Grotesque + Hanken; C JetBrains/Martian mono display + readable sans for prose. All self-hosted via the engine's font imports (no Google Fonts).

## The product's own idea

"The same card, nineteen products." A band of tiles in which one sample component renders under each direction's real tokens (type, radius, depth, neutrals), plus the eleven axes as a list. It is drawn in static HTML and CSS only (scoped custom properties per tile, e.g. a `data-direction` attribute whose tokens come from `scripts/lib/design-catalog.mjs` at build time, as `DirectionComparison.astro` already imports `DIRECTIONS`). The page therefore demonstrates the engine rather than describing it. Example content in the tile ("Order #1042") is labelled example. The sketches fake the tiles by hand; the build should generate them from the catalogue so they cannot drift.

## Layout

Common to A, B, C (content identical; the order differs):

- H1 (single): "One scaffold. Every product looks like itself." (proposed; replaces "Start every build at full speed."). Needs an ES line: "Un andamio. Cada producto con su propia cara." (to be reviewed by the owner). Keeps `style="view-transition-name: page-title"` (asserted by `view-transitions.test.ts`).
- Sub: one sentence on own DNA plus the governed loop; `npm create inceptor-app` block; primary "Quick start" (`/docs/start-here/quick-start/`), secondary "See the looks" (`/looks/`), tertiary "Explore the gallery" (`/gallery/`).
- Sections: looks wall (the idea), how a feature ships (4 steps, with links to the 60-second tour and `/how-it-works/`), eleven axes, honest build-time numbers (the existing `import.meta.glob` counts plus "0 KB JS by default"), what's inside (category grid, as today), status strip, FeedbackFAB hint.
- A: hero left, four tiles right; full-width ruled bands; wall directly under the hero. B: command + terminal block, rail timeline, wall after. C: giant headline, snap-scrolling row of tiles (region with `aria-label` and `tabindex=0`).
- Phone (390 px): single column; tiles wrap in A and B, scroll in C; the stats grid is 2 by 2; nav wraps (checked in C). Dark: the sketches follow `prefers-color-scheme`; the build uses the DNA's dark tokens.

## Primary task and acceptance

Entry point: a developer lands on `/` or `/es/`. Result: they read in the first screen that each project gets its own look, can copy `npm create inceptor-app`, and reach Quick start in one tab-sequence. Keyboard order: skip link, nav, Quick start, See the looks, Gallery, then the sections; the skip link targets `#main-content` (the `<main>` carries the id; in the build the hero must sit inside or before `<main>` as today).

States: no JS needed; no loading, empty or error states exist on this page. The stats use build-time counts, so nothing can be empty. Reduced motion: no entrance animation, no spin or float. Print is not asserted.

Acceptance: one h1; every link the tests assert still present; 4.5:1 in both themes; no layout overflow at 320 px; `npm run check:budgets` still passes for `/` (static JS must stay at or under 6 kB; this redesign adds none); `design:slop` clean; ES page has the same structure and `lang="es"`.

## UX rules

Playbook IDs were not looked up in this round (prometeo should map them from `docs/design/ux-ui-playbook.md`). The rules the layout depends on, in words:

- Keep the existing nav and the skip link (target `#main-content`).
- One primary action per screen (Quick start); the rest are outlines or links.
- Motion uses the DNA's role tokens only (`MOTION-*`), no `transition-all`, and every entrance has a reduced-motion path.
- Avoid the convergence tropes (`SLOP-13`): centred hero, three identical cards, gradient glow.
- If C is chosen: the scroller is a labelled, keyboard-focusable region.

## Requirements found in tests

- `src/tests/agent-readable.test.ts`: `index.astro` contains JSON-LD `WebSite` and `SoftwareSourceCode`; keep.
- `src/tests/view-transitions.test.ts`: `view-transition-name: page-title` on each route's title.
- `src/tests/wave4-howitworks-badges.test.ts`, `wave2-fixes.test.ts`, `skip-link-target.test.ts`: `id="main-content"` on `<main>`; the skip link targets it.
- `src/tests/hero-media.test.ts` and `init-looks.test.ts` read `src/pages/index.astro` of generated projects (init templates), not this repo's home; check they are unaffected. `src/tests/section-composition.test.ts` also reads index pages: confirm before editing (not verified).
- `src/tests/check-budgets.test.ts` and `performance-budgets.json`: `/` is in the `site` group, 6 kB static JS cap, measured 5.9 kB. No new static JS; any island must be `client:*` lazy and stay out of the static count.
- `src/tests/route-parity.test.ts`: the ES home must exist and match the EN route set; i18n strings live in `src/i18n/`.
- The current H1 text ("Start every build") is referenced by `src/pages/es/index.astro` and `src/i18n/en.ts` only; no test asserts it (grep), so it can change.

## Out of scope

- Changing other pages' look (unless the owner chooses to apply the DNA site-wide, question 3).
- New static JS, remote fonts or images, real screenshots of other sites.
- Changing the nav, FeedbackFAB, the `/looks` pages or the init templates.
- Design Companion: skipped, no browser in this environment; the HTML sketches are reviewed from disk.

## Open items

- Owner decisions: see the questions in the hand-off (DNA/composition, H1 wording, scope of the DNA).
- Not verified: dark theme and 320 px rendering of A and B (A, B at 1280 and C at 390 were rendered; the dark media query is written but not looked at); contrast of the sketches' own hand-written palette (the engine's contrast check covers only the DNA tokens, not the tile samples); the tiles' real rendering under 19 directions; the ES copy; whether `data-direction` token scoping is cheap in CSS-only at build.
- Sketch fonts are system fallbacks, so type character differs from the DNA's pairing; judge type in `dna-options.html`.
- The page's own prior `rise`/`float-slow`/`spin-slow` animations must get a reduced-motion check when rebuilt.
