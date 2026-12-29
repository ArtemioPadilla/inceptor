# UX/UI playbook

The rules every screen built on this scaffold follows, and the floor its look must clear.
Each rule has an ID. Cite the ID instead of restating the rule: cite `SRCH-1`
in specs and findings.

- `dedalo` lists the IDs a design depends on in the spec's "UX rules" section; `prometeo` turns them into acceptance criteria; `forja` builds the states they name; `momo` and `centinela` cite the rule each finding breaks. The skills `frontend-craft`, `ux-patterns` and `design-review` point here.
- The look comes from the design DNA and the approved spec. These rules hold whatever the look is.
- A spec may override a rule only if it names the rule and says why. `A11Y-*` rules never lose.
- IDs are stable: new rules go at the end of their section; a retired rule keeps its number, marked retired.
- Print one rule instead of reading the file: `npm run design:rule -- SLOP-2`.
- **Why** links the evidence. **Nuance** marks weak evidence, our own inferences and common misuse. The research (December 2026) lives in the scaffold's repository, under [`docs/design/research/`](https://github.com/ArtemioPadilla/inceptor/tree/main/docs/design/research) (`ux-ui-diversity/`, `glass-and-platforms/`).

## How rules are checked

1. **`npm run design:slop`** scans source text (`src/` by default), with no browser, for colour literals, stock palette classes, default and remote fonts, eyebrows, emoji icons, placeholder or cliché copy, and motion that ignores the `MOTION-*` rules (`transition-all`, `ease-in`, growing from `scale(0)`, long or layout transitions, ungated hover movement). It exits 1 on any `error` (with `--strict`, on any finding). A deliberate exception carries the reason on the line or the line above: `<!-- design-slop-ignore raw-color: GitHub's code theme -->`.
2. **`npm run design:review`** lints rendered pages. Against `npm run build && npm run preview`, Playwright opens each page at 390, 768 and 1440 px, in light and dark, with reduced motion on, and measures what the browser computed. A second pass with motion allowed reads each control's transitions (`motion-*`), and a 320 px pass checks only for sideways scroll. Phone widths emulate a touch screen, so `pointer-coarse:` rules apply; fixed first-visit notices marked `data-transient-notice` are left out of the screenshots. Screenshots, `report.json` and `report.md` go to `design-review/` (gitignored). `--strict` exits 1 when an `error` remains. Thresholds are defaults in `scripts/lib/design-lint.mjs`; the code is the source of truth.
3. **`momo`**, the critic, reads the screenshots, the lint report, `DESIGN.md`, the spec and this file, and judges what code cannot: whether the job is obvious, hierarchy, states, copy, distinctiveness. It is advisory.

Accessibility has its own suites: `npm run a11y` (axe-core and screen-reader
specs) and `npm run ux:check` (contrast and reduced motion).

**What blocks.** Only deterministic checks and accessibility: an `error` from
`design:slop` or `design:review`, or a failure in `a11y` or `ux:check`. Model
findings never block alone. Model critique of UIs was about half accurate, and
fell from 52% to 39% over repeated rounds
([Duan et al.](https://arxiv.org/html/2403.13139)); general models pick the
better of two designs barely above chance
([UIClip](https://arxiv.org/html/2404.12500);
[WiserUI-Bench](https://arxiv.org/html/2505.05026v5)), and do best at
"interesting or generic" between clearly different designs
([Luera et al.](https://arxiv.org/html/2510.08783v1)). So:

- A finding no measurement supports is at most Medium unless a human confirms it.
- A measurable claim ("misaligned") is checked against `report.json`, and dropped if the lint disagrees.
- A model-only finding must hold in a second look (another width or theme). Versions are compared in both orders.
- At most two fix rounds (the `design-review` skill).

Neither script runs in CI (minutes are a budget, `AGENTS.md`); run both before
a PR that changes what a page looks like. On the **Check** line, `spec` means
`dedalo` records the decision and review checks the build against it, and
`manual:` is a step a person or agent performs.

## Severity

Rate severity after finding the problems, by frequency, impact and persistence
([NN/g](https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/)).
One rater is unreliable; NN/g averages three, and agents use `momo`'s second
look.

| Severity | Nielsen | Meaning                                                                                                                | Effect                               |
| -------- | ------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Blocker  | 4       | The user cannot finish the job, an accessibility floor is broken, or a check reports `error`.                          | Fix before the PR.                   |
| High     | 3       | The job is slowed or confused, or the page contradicts the spec.                                                       | Fix, or record a waiver in the spec. |
| Medium   | 2       | Hierarchy, consistency or distinctiveness a user notices. Default for a lint `warn`; ceiling for a model-only finding. | Fix in files you touch, or log it.   |
| Nit      | 1       | Cosmetic.                                                                                                              | Log it.                              |

Nielsen's 0 means: drop the finding. Record each finding as rule ID, route,
element, viewport, theme, severity, then standard → gap → fix, with the
evidence (screenshot or measurement).

## VIS: visual craft floor

What every page clears, whatever its direction. Each rule maps to the
`design:review` lint that measures it; thresholds are practitioner heuristics
tuned on this template, not research cut-offs.

### VIS-1 · Follow a type scale

**Rule.** Six to eight font sizes per page, all from the theme scale (`text-sm` … `text-7xl`); no `text-[13px]`. Each heading level is clearly larger than the next. Prefer a type role (`type-display`, `type-headline`, `type-title`, `type-body`, `type-label`: size, leading, tracking and weight in one class, after M3's type scale and Apple's text styles) to a hand-picked size and weight.
**Why.** Near-identical sizes make no hierarchy; Anthropic asks for decisive size jumps ([Anthropic](https://claude.com/blog/improving-frontend-design-through-skills)).
**Check.** `design:review → type-scale` (warn at 9 sizes, error at 13).

### VIS-2 · Few families, few weights

**Rule.** At most three families, through `font-display`, `font-sans` and `font-mono`, clearly different in structure. Two or three weights, in large steps (400 and 700, not 400 and 500).
**Why.** "Clearly distinct" faces ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)) and weight extremes ([Anthropic](https://claude.com/blog/improving-frontend-design-through-skills)); faces too alike read as a mistake ([TypeTogether](https://www.typetogether.com/typographic-matchmaking)).
**Check.** `design:review → type-families` (error at 4), `type-weights` (warn at 5). A specimen that shows other directions on purpose (the home's looks wall) carries `data-design-specimen` and is left out of the count.

### VIS-3 · Readable text

**Rule.** Running text sets 45–75 characters per line, at 16 px or more, with line-height 1.5–1.7. Inputs are 16 px or more on phones.
**Why.** WCAG 1.4.8 caps lines at 80 characters ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html)); 16 px inputs ([Vercel](https://github.com/vercel-labs/web-interface-guidelines)).
**Check.** `design:review → line-length` (warn above 85ch), `body-size` (warn under 14 px), `body-leading` (warn under 1.3). `design:review → min-text-size` (error under 11 px, the HIG minimum).
**Nuance.** The lint floors sit below the rule; passing them does not meet it.

### VIS-4 · Space on the grid

**Rule.** Every margin, padding and gap is a step of the spacing scale (`--spacing`). Space between groups is larger than space within them.
**Why.** Tokens, not magic numbers ([OneRedOak](https://raw.githubusercontent.com/OneRedOak/claude-code-workflows/main/design-review/design-review-agent.md)); proximity shows grouping (`LAW-6`).
**Check.** `design:review → spacing-grid` (warn when over 15% of values are off the grid).
**Nuance.** The grid is the project's `--spacing` (a DNA may set 3.6 or 4.4 px); values of 2 px or less are ignored.

### VIS-5 · Small radius and elevation scales

**Rule.** Three or four radii from `--radius`, a child's no larger than its parent's. Three or four theme shadows, lit from one direction and tinted toward the surface. Surfaces step forward in tiers (`bg-surface-container-lowest` … `-highest`, M3's surface containers): cards on the low tier, menus, popovers and dialogs on the high one, so a menu over a card separates in dark without a heavier shadow.
**Why.** One radius token ([shadcn](https://ui.shadcn.com/docs/theming)); concentric radii, layered tinted shadows ([Vercel](https://github.com/vercel-labs/web-interface-guidelines); [Comeau](https://www.joshwcomeau.com/css/designing-shadows/)).
**Check.** `design:review → radius-scale`, `elevation-scale` (warn at 5 of either).

### VIS-6 · Few colours, all tokens

**Rule.** Every colour is a token. Plan four to six named colours: one dominant, one sharp accent, neutrals, states. Under 11 text and 11 surface colours per page (the ink of each brand fill counts as a text colour).
**Why.** Dominant colours with sharp accents beat even palettes ([Anthropic](https://claude.com/blog/improving-frontend-design-through-skills)).
**Check.** `design:review → color-count` (warn at 11 text or 11 backgrounds); source: `design:slop → raw-color`, `palette-color`.

### VIS-7 · One primary action per view

**Rule.** One filled primary action per screenful, placed where attention already is (submit under the last field). Secondary actions look secondary; destructive ones sit apart.
**Why.** The item that differs is remembered (Von Restorff), extra options slow choice (Hick), and distance slows pointing (Fitts) ([Laws of UX](https://lawsofux.com/)).
**Check.** `design:review → primary-actions` (warn at 3 in the first viewport); `momo`.
**Nuance.** The lint tolerates two; the rule is one.

### VIS-8 · One h1, headings in order

**Rule.** Exactly one `h1`; heading levels never skip; visual size follows level.
**Why.** Screen-reader users and skimmers move by headings ([axe-core](https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md)).
**Check.** `design:review → heading-h1`, `heading-order`; `a11y`.

### VIS-9 · Targets big enough to hit

**Rule.** Every target is at least 24×24 px (links inside sentences exempt); primary controls and navigation are 44×44 px at phone width. A target smaller than that keeps at least 8 px from the next one, so a thumb does not hit both.
**Why.** WCAG 2.5.8 and 2.5.5 ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html); [W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html)); small targets are slow to hit (Fitts).
**Check.** `design:review → target-size` (error under 24 px), `touch-target` (warn under 44 px up to 480 px wide), `target-spacing` (warn: a small target under 8 px from the next at phone width).
**Nuance.** 2.5.8 accepts a small target with enough spacing; the lint does not measure spacing.

### VIS-10 · No sideways scroll

**Rule.** No page scrolls horizontally at any width from 320 px. A scroller that holds `sr-only` text (a label in a table cell) is `relative`, or the hidden text escapes it and the page scrolls sideways; `overflow-x` names the element that sticks out.
**Why.** WCAG 1.4.10 Reflow ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)).
**Check.** `design:review → overflow-x` (error); manual: `--viewports 320x640`.
**Nuance.** The `scroller` composition scrolls sideways inside its own labelled, focusable region only from the `sm` breakpoint up; below it the cards stack vertically, so nothing needs sideways scrolling at 320 px (WCAG 1.4.10).

### VIS-11 · The project's identity, not the scaffold's

**Rule.** A shipped page does not keep the scaffold's hue, radius, display face and text face unless the spec chose them.
**Why.** Kept defaults make projects siblings; unguided models drift to the probable centre ("distributional convergence", [Anthropic](https://claude.com/blog/improving-frontend-design-through-skills)).
**Check.** `design:review → template-look` (warn at 3 of 4 tokens); `momo`.
**Nuance.** New tokens are necessary, not sufficient (`SLOP-9` to `SLOP-13`).

### VIS-12 · Composition changes structure, never content

**Rule.** The arrangement of sections (stack, bento, scroller, editorial, timeline) changes layout only: the same items, in the same reading order, with the same contrast and target sizes.
**Why.** A composition that hides content or reorders it for the eye alone breaks reading order and keyboard order (WCAG 1.3.2, 2.4.3).
**Check.** `src/tests/section-composition.test.ts` (every value renders every item, in order, with tokens only); manual: tab through the page.

### VIS-13 · Nested corners share a centre

**Rule.** A rounded box inside a rounded parent is concentric with it: inner radius = outer radius − border − padding, never below half the outer radius. Once the gap is wider than the outer radius the child is not nested, and its own radius stands. Use the `rounded-nested` utility (`--nest-radius`, `--nest-pad`, `--nest-border`).
**Why.** Equal radii at different distances from the edge make the gap look pinched at the corner; plain subtraction collapses to a square corner at large paddings, which looks just as wrong (concentric-corner explainer by ariakitjs, 2026).
**Check.** `design:review → nested-radius` (taste: listed, never fails); `src/tests/design-lint.test.ts`.
**Nuance.** The lint measures boxes near the parent's top-left corner only; a child flush with the edge (gap under 1 px) is clipped by the parent and ignored.

## SLOP: anti-generic rules

Models sample the most probable choices, so generated sites converge
([Anthropic](https://claude.com/blog/improving-frontend-design-through-skills)).
Ban-lists only move the centre: Anthropic's skill later had to name the cream,
serif and terracotta look its earlier advice helped create
([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)).
These rules catch the tells; the escape is the design round (`dedalo`). The
lists are dated calibration data (December 2026). `SLOP-1` to `SLOP-8` and
`SLOP-14` are scanned in source; the rest need judgement. `SLOP-14` and `SLOP-15` are taste:
opinion from shared "AI slop" lists, reported as suggestions that never fail a
run, and a project may keep any of them on purpose (`design/slop.json`).

### SLOP-1 · Colours come from tokens

**Rule.** No colour literals (`bg-[#…]`, colours in `style`) and no stock hues (`bg-blue-500`). Add a token; status colours use `success`, `warning`, `destructive`.
**Why.** Literals escape the DNA and break dark mode; the shadcn skill bans them ([shadcn skill](https://github.com/shadcn-ui/ui/blob/main/skills/shadcn/SKILL.md)).
**Check.** `design:slop → raw-color` (error), `palette-color` (warn).

### SLOP-2 · No default AI gradient

**Rule.** No purple, violet or indigo gradients into pink, blue or cyan unless the spec chose one. No gradient text.
**Why.** "Purple gradients on white backgrounds" is the first default Anthropic names ([Anthropic](https://claude.com/blog/improving-frontend-design-through-skills)); impeccable refuses gradient text ([impeccable](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/reference/craft-floor.md)).
**Check.** `design:slop → ai-gradient`, `gradient-text` (warn).

### SLOP-3 · The main face is a decision

**Rule.** A font stack does not lead with Inter, Roboto, Open Sans, Lato, Arial, Helvetica, Poppins, Montserrat, Space Grotesk, Playfair Display, Geist, Plus Jakarta Sans or `system-ui`.
**Why.** Anthropic names most as the unguided default ([Anthropic](https://claude.com/blog/improving-frontend-design-through-skills)); 860 SaaS pages list Inter and Geist as most popular ([SaaS Landing Page](https://saaslandingpage.com/)).
**Check.** `design:slop → default-font` (warn).
**Nuance.** Fine as fallbacks. Poppins, Montserrat and Playfair are listed by impression. A real brand font stays, with an ignore comment.

### SLOP-4 · Fonts are self-hosted

**Rule.** No requests to `fonts.googleapis.com` or `fonts.gstatic.com`; install from Fontsource.
**Why.** The template self-hosts faces with metric-matched fallbacks; faces not on Fontsource (Satoshi, Clash Display) are out ([Fontsource API](https://api.fontsource.org/v1/fonts)).
**Check.** `design:slop → remote-font` (error).

### SLOP-5 · Eyebrows are rare

**Rule.** One or two all-caps tracked labels per page at most, never one above every heading.
**Why.** "Template chrome" ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)); impeccable bans them ([impeccable](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/reference/craft-floor.md)).
**Check.** `design:slop → eyebrow-everywhere` (warn above 3 per file).

### SLOP-6 · No emoji as icons

**Rule.** Icons come from `lucide-react` (`aria-hidden` when decorative), or are left out.
**Why.** Emoji render differently per system and read as placeholders ([impeccable](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/reference/craft-floor.md)).
**Check.** `design:slop → emoji-icon` (warn).

### SLOP-7 · No placeholder copy or invented proof

**Rule.** No lorem ipsum or "Feature one". Use real copy, label example data, never invent numbers, testimonials or logos.
**Why.** Render gates flag placeholder text as a tell ([taste-skill](https://github.com/Leonxlnx/taste-skill)); `dedalo` works only with real copy; invented proof is a dark pattern (`docs/ETHICS.md`).
**Check.** `design:slop → placeholder-copy` (error); invented proof: `momo`.

### SLOP-8 · No launch-copy clichés

**Rule.** No "unlock the power", "seamless", "next-level", "empower", "al siguiente nivel". Say what the product does, for whom.
**Why.** Anthropic's skill asks for the user's terms and concrete actions ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)).
**Check.** `design:slop → slop-copy` (warn).
**Nuance.** Our list, not measured. Fix the sentence, not the word.

### SLOP-9 · No SaaS-card kit

**Rule.** No page built from identical rounded icon cards with one radius and one grey shadow; never cards in cards.
**Why.** Named in Anthropic's calibration list ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)); nested cards are "always wrong" ([impeccable](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/reference/craft-floor.md)).
**Check.** `design:review → box-nesting` (taste: bordered or shadowed boxes three deep); `momo`.

### SLOP-10 · No template skeleton

**Rule.** Do not default to centred hero, three feature cards, logos, testimonials, pricing, FAQ. Use the chosen direction's layout model.
**Why.** Practitioners describe the typical generated page exactly so ([925 Studios](https://www.925studios.co/blog/ai-slop-design-tells); [Superdesign](https://superdesign.dev/blog/why-ai-design-looks-generic)).
**Check.** `momo`.
**Nuance.** Opinion sources; the problem is the default order and sameness, not each section.

### SLOP-11 · The product's own idea, not decoration

**Rule.** The first screen shows the most characteristic thing in the product's world (data, place, object, promise), not blobs, meshes or a hero metric (big number, small label, gradient).
**Why.** Anthropic's skill opens with the subject and names the hero metric as the default ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)).
**Check.** `spec` ("The product's own idea"); `momo`.

### SLOP-12 · Pass the similar-prompt test

**Rule.** Ask: would I have produced this for any similar brief? If yes, change the generic part and say what changed. Spend boldness in one place.
**Why.** Anthropic's skill checks its plan against a similar prompt ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)); judges are most reliable on this pairwise call ([Luera et al.](https://arxiv.org/html/2510.08783v1)).
**Check.** `spec` ("Directions considered"); `momo` against the stock template, both orders.

### SLOP-13 · Second-order defaults are still defaults

**Rule.** Not escapes: cream, high-contrast serif and terracotta; near-black with one acid-green or vermilion accent; broadsheet hairlines with zero radius; template chrome ("A · B · C" strings, mono labels, "→" on links); light or dark chosen by category.
**Why.** Anthropic added these clusters after its own advice created them ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)); impeccable adds theme-by-category ([impeccable](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/reference/craft-floor.md)).
**Check.** `momo`.
**Nuance.** Allowed when the brief's own words call for it. The scaffold's default trio sits near the first and last clusters.

### SLOP-14 · Taste: the scannable signs

**Rule.** Treat these as suggestions, not defects: an arrow on every button, words joined by middle dots, sparkle icons, "real" and "quiet" in page copy, "01 / 02 / 03" section labels, small pulsing dots, coloured left borders on cards, round invented numbers ("10x", "99.9%", "10,000+"), sections that fade in on scroll.
**Why.** Shared lists of "signs a design is AI slop" (December 2026) name them; they are opinion, and each has legitimate uses (a typing indicator pulses; a real metric has a source).
**Check.** `design:slop` → `arrow-buttons`, `dot-separators`, `sparkle-icon`, `taste-words`, `numbered-sections`, `pulse-dot`, `accent-border`, `made-up-stats`, `scroll-reveal` (taste: reported, never fail; switch off or raise to warn in `design/slop.json`).
**Nuance.** Keep one on purpose and say why in the spec; the scanner is there to make it a decision, not a reflex.

### SLOP-15 · Taste: the signs a scan cannot see

**Rule.** Look, as suggestions, for: a cream or off-white page by reflex; one italic or highlighted word in every headline; everything inside a card; three icon cards in a row; a pill above the headline; two-word sentences as rhythm; blurry glows behind the hero; dithering or noise as default texture; Instrument Serif as the default display face.
**Why.** The same shared lists (December 2026); they overlap with `SLOP-9`, `SLOP-10` and `SLOP-13`.
**Check.** `momo` (as a suggestion with this ID, never a blocking finding).
**Nuance.** The design DNA already limits several: glows and aurora are canonical only in `glass`, the highlighted word is off by default, Instrument Serif belongs to `quiet`.

### SLOP-16 · No default app shell

**Rule.** For an app screen, do not start from the default app shell: a left sidebar, a top bar with search, bell and avatar, a greeting, a row of four metric cards, then a chart next to a table. Start from the task: what the person came to do is the first and largest thing. Keep each piece of that shell only when the task needs it.
**Why.** It is to app screens what `SLOP-10` is to landings: every generator produces it, whatever the product does.
**Check.** `momo` (at most Medium: whether the shell fits is a judgement).
**Nuance.** A monitoring dashboard can deserve exactly this layout, and people know it (`HEU-4`). The finding is a piece nobody uses, not the shape. No scan checks this, because the shape alone proves nothing.

## HEU: Nielsen's usability heuristics

Paraphrased from NN/g
([NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)). NN/g uses
three to five independent evaluators, each walking the task twice, first to
learn, then to critique
([NN/g](https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/)).
Agents run separate persona passes (first-time, returning, power, keyboard,
phone) and merge; that adaptation is untested and never replaces user testing.
A violation can be a fair trade-off (NN/g accepts the mobile hamburger): record
it in the spec.

### HEU-1 · Visibility of system status

**Rule.** Actions over about 1 s show a pending state; every async change ends in visible success or failure; navigation shows where the user is.
**Why.** Heuristic #1 ([NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)); timings in `PERF-1`.
**Check.** manual: throttle the network.

### HEU-2 · Match between the system and the real world

**Rule.** No column names, enum keys, HTTP codes or jargon in the UI; lists follow the user's order, not storage order.
**Why.** Heuristic #2 ([NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)).
**Check.** `momo`; manual: grep UI strings.

### HEU-3 · User control and freedom

**Rule.** Every modal, drawer and multi-step flow has a visible exit, and Back keeps entered data. Offer Undo (`FLOW-5`).
**Why.** Heuristic #3 ([NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)).
**Check.** manual.

### HEU-4 · Consistency and standards

**Rule.** One action, one label, icon and position. Web conventions hold (`LAW-2`); browser shortcuts are never overridden.
**Why.** Heuristic #4 ([NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)).
**Check.** `momo` across pages.

### HEU-5 · Error prevention

**Rule.** Constrain impossible input, default to the likely value, confirm costly irreversible actions specifically.
**Why.** Heuristic #5 ([NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)).
**Check.** manual: try the obvious wrong inputs.

### HEU-6 · Recognition rather than recall

**Rule.** No screen depends on something the user can no longer see. Show recent items and searches where users return.
**Why.** Heuristic #6 ([NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)); the basis of `SRCH-1`.
**Check.** `momo`.

### HEU-7 · Flexibility and efficiency of use

**Rule.** Frequent tasks get an accelerator novices can ignore; nothing is reachable only through one (`STAGE-7`).
**Why.** Heuristic #7 ([NN/g](https://www.nngroup.com/articles/flexibility-efficiency-heuristic/)).
**Check.** `spec` (the power state of each screen).

### HEU-8 · Aesthetic and minimalist design

**Rule.** Every element supports the screen's main task; rare options go behind disclosure (`STAGE-9`).
**Why.** Heuristic #8: extra information competes with the relevant ([NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)).
**Check.** `momo`.
**Nuance.** Minimalist means relevant, not sparse. A GPT-4 critic applied this one worst ([Duan et al.](https://arxiv.org/html/2403.13139)); model findings need a second look.

### HEU-9 · Recognise, diagnose and recover from errors

**Rule.** Errors are plain, precise, next to the cause, keep the input and suggest a fix (`FORM-6`, `COPY-2`).
**Why.** Heuristic #9 ([NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)).
**Check.** manual: submit each form empty, then wrong.

### HEU-10 · Help and documentation

**Rule.** The product works without help. Help, where needed, is in context, searchable and step by step. The FeedbackFAB is on every page and never covers a primary action.
**Why.** Heuristic #10 ([NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/)); contextual tips beat tutorials ([NN/g](https://www.nngroup.com/articles/mobile-app-onboarding/)).
**Check.** `momo` at 390 px; manual.

## LAW: laws of UX

Named principles from [Laws of UX](https://lawsofux.com/) (Jon Yablonski).
Turning a law into a rule is our interpretation; paraphrase, never copy (licence
below). Laws applied inside other rules: Fitts and Von Restorff (`VIS-7`,
`VIS-9`), Doherty (`PERF-1`), Postel (`INPUT-7`), Zeigarnik (`STAGE-5`), serial
position (`FLOW-9`).

### LAW-1 · Hick and choice overload

**Rule.** About seven primary options per decision point; more only grouped and labelled. Sets over about ten get a recommended default, comparison help or filtering.
**Why.** Decision time grows with choices ([Laws of UX](https://lawsofux.com/)); Baymard caps suggestions at 10 on desktop, 4–8 on mobile ([Baymard](https://baymard.com/blog/autocomplete-design)).
**Check.** `momo`.
**Nuance.** "Seven" and "ten" are working limits, not research cut-offs.

### LAW-2 · Jakob: keep known conventions

**Rule.** Logo top left links home, search at the top, account top right, links look like links. The spec justifies any deviation.
**Why.** Users expect sites to work like the ones they know ([Laws of UX](https://lawsofux.com/)).
**Check.** `momo`.
**Nuance.** A direction changes how conventions look, not where they are.

### LAW-3 · Miller and cognitive load: chunk, carry nothing

**Rule.** Chunk long numbers (`1234 5678`), lists and forms. Users never compute or carry values between screens: show totals, units, active filters, a summary before submit.
**Why.** Working memory is small ([Laws of UX](https://lawsofux.com/)); GOV.UK asks one thing per page so users can focus ([GOV.UK](https://design-system.service.gov.uk/patterns/question-pages/)).
**Check.** `momo`.
**Nuance.** "7 ± 2" is not a menu cap: visible items are recognised, not recalled.

### LAW-4 · Tesler: the system absorbs the complexity

**Rule.** Lookup, autofill, defaults and earlier answers carry the effort. No field asks for what the system knows.
**Why.** Some complexity can only be moved ([Laws of UX](https://lawsofux.com/)); Baymard moves it with address lookup and billing-same-as-shipping ([Baymard](https://baymard.com/blog/checkout-flow-average-form-fields)).
**Check.** `spec`.

### LAW-5 · Peak-end: design the last screen

**Rule.** Each key flow ends by saying what happened and what comes next, with the next action. The most stressful step keeps input and offers recovery.
**Why.** Experiences are judged by their peak and end ([Laws of UX](https://lawsofux.com/)).
**Check.** `spec`; `momo`.
**Nuance.** The underlying studies were not reviewed.

### LAW-6 · Grouping: proximity, region, similarity

**Rule.** A label sits closer to its field than to any other. Controls read together share a visible border or fill, not a shadow alone. Same function, same look.
**Why.** Gestalt grouping ([Laws of UX](https://lawsofux.com/)); subtle shadows fail low-vision users ([NN/g](https://www.nngroup.com/articles/mega-menus-work-well/)); equidistant labels mislead ([NN/g](https://www.nngroup.com/articles/web-form-design/)).
**Check.** `momo`.

### LAW-7 · Goal-gradient: real progress only

**Rule.** "Step 2 of 4" only when the total is known and stable; no progress bar by default; never a fake head start.
**Why.** Motivation rises near a goal ([Laws of UX](https://lawsofux.com/)), but removing a 12-step indicator changed neither completion nor time on GOV.UK ([GOV.UK](https://design-system.service.gov.uk/patterns/question-pages/)).
**Check.** `spec`.

### LAW-8 · Aesthetic-usability: polish is not proof

**Rule.** Judge by task completion, not looks. Polish never hides an open Blocker or High.
**Why.** Attractive designs seem more usable ([Laws of UX](https://lawsofux.com/)); model judges overrate ease of use ([Luera et al.](https://arxiv.org/html/2510.08783v1)); Lattice's clean UI still draws "odd tab names" complaints ([G2](https://www.g2.com/products/lattice-lattice)).
**Check.** `momo` weights usability above polish.

## STAGE: the user's stage

### STAGE-1 · Adapt the UI to the user's stage

**Rule.** For each primary screen the spec designs three states. **First run:** an empty state that teaches, with one obvious first action. **Returning:** resume (recent items, drafts, kept filters). **Power:** shortcuts, bulk actions, saved views, a command palette where it pays. Derive the stage from data (account age, item count, last visit), never by asking.
**Why.** Accelerators unseen by novices let one design serve both ([NN/g](https://www.nngroup.com/articles/flexibility-efficiency-heuristic/)); they must be easy to ignore and never the only path ([NN/g](https://www.nngroup.com/articles/ui-accelerators/)).
**Check.** `spec`; `momo` with an empty and a seeded account.
**Nuance.** Most users never become experts on a site, so the novice path stays primary unless use is daily ([NN/g](https://www.nngroup.com/articles/novice-vs-expert-users/), 2000). Personalise content, never navigation: systems guess wrong and few users customise ([NN/g](https://www.nngroup.com/articles/customization-personalization/)). The source video could not be read. Keep the stage in a Nano Store, read through `useClientPreference`.
**In the scaffold.** `EmptyState` has `kind` (`first-run` with ordered `steps`, `no-results` with `suggestions`, `cleared`).

### STAGE-2 · Value before tours

**Rule.** No tutorial before the core object is visible; test without onboarding first. If kept: three steps or fewer, Skip on each, only what the first session needs.
**Why.** Card-deck tutorials did not improve performance, and onboarding should not prop up poor design ([NN/g](https://www.nngroup.com/articles/mobile-app-onboarding/)).
**Check.** `spec`; `momo`.
**Nuance.** NN/g studied mobile apps; "three" is ours.

### STAGE-3 · Empty states teach

**Rule.** Every collection's empty state says it is empty (not loading), what will appear, and offers the action or sample data that fills it.
**Why.** Empty states teach and lead to the key task ([NN/g](https://www.nngroup.com/articles/empty-state-interface-design/)).
**Check.** `momo` (empty-account screenshot); `/gallery/`.

### STAGE-4 · Hints in context, once

**Rule.** A hint appears when its feature first becomes usable, one at a time. "What's new" only for new features, once, dismissible.
**Why.** Help at the moment of need beats tutorials; repeats get ignored ([NN/g](https://www.nngroup.com/articles/mobile-app-onboarding/)).
**Check.** manual.

### STAGE-5 · Returning users resume

**Rule.** A returning user's home leads with recent items, drafts and unfinished tasks. Never invent incompleteness ("Profile 80% complete" for optional data).
**Why.** Recognition beats recall (heuristic #6); unfinished tasks stay in mind (Zeigarnik, [Laws of UX](https://lawsofux.com/)); exploiting it is a dark pattern (`docs/ETHICS.md`).
**Check.** `spec`; `momo` with a seeded account.
**Nuance.** Our inference; no research on "resume" was found.

### STAGE-6 · State survives navigation

**Rule.** Filters, sort, scroll position, tab and drafts survive navigation; Back returns to the same place. List state lives in the URL.
**Why.** Lists that reset break refinding ([NN/g](https://www.nngroup.com/articles/infinite-scrolling-tips/)); many shops lose applied filters ([Baymard](https://baymard.com/blog/current-state-product-list-and-filtering)).
**Check.** manual: filter, open an item, press Back.

### STAGE-7 · Accelerators are extras, taught late

**Rule.** Frequent actions get shortcuts, shown in menus and tooltips, never overriding browser shortcuts. Offer a shortcut once, after the user has done the action the slow way.
**Why.** Accelerators are extra paths, introduced gradually ([NN/g](https://www.nngroup.com/articles/ui-accelerators/)).
**Check.** manual: a keyboard pass.

### STAGE-8 · Lists for daily use

**Rule.** Lists used daily support multi-select with bulk actions, saved views and a density setting.
**Why.** NN/g's table guidance supports batch actions ([NN/g](https://www.nngroup.com/articles/data-tables/)).
**Check.** manual.

### STAGE-9 · Progressive disclosure, two levels

**Rule.** Frequent features first, chosen from usage data; advanced ones one level down, two levels at most. The control names what it reveals ("Advanced shipping options", not "More").
**Why.** Deeper designs lose users; the label sets expectations ([NN/g](https://www.nngroup.com/articles/progressive-disclosure/)).
**Check.** `momo`.

## SRCH: search

### SRCH-1 · Make search useful before the first keystroke

**Rule.** On focus with an empty query, open a panel only if it has content: recent searches (up to five, each removable, plus "Clear history"), then popular searches, top destinations or suggested categories (up to five). Typing switches to suggestions (`SRCH-4`). Never open on page load.
**Why.** Recognition over recall (heuristic #6). Success fell from 51% on the first query to 32% and 18% later ([NN/g](https://www.nngroup.com/articles/search-visible-and-simple/)); large retailers show recent and trending queries on click ([CMR](https://cmr.berkeley.edu/2025/10/when-the-search-bar-knows-what-you-want/)).
**Check.** `spec` (focus, typing and zero-results states); manual: focus as a new and a returning user.
**Nuance.** Recent searches on focus rest on vendor guidance ([Algolia](https://www.algolia.com/doc/ui-libraries/autocomplete/guides/adding-recent-searches)). Popular items are weaker: unrelated suggestions were used 7 times in 60 ([NN/g](https://www.nngroup.com/articles/enriched-site-search-suggestions/)); keep them if they test well. Unprompted history drew criticism for Google ([Search Engine Land](https://searchengineland.com/google-home-page-search-box-now-shows-recent-searches-default-287154)): say where history is stored and let users clear it.
**In the scaffold.** `CommandPalette` takes `suggested` and `recentKey`: Recent and Suggested show before the first keystroke; arrow keys move through results; Enter runs the first one; a query with no match offers a way out. `results` and `note` show what a search somewhere else finds, and where it stands.

### SRCH-2 · A visible field, not an icon

**Rule.** With more than about 50 items or several content types, search is a visible header field on every page; on phones an expanding icon is acceptable. Never inside a menu.
**Why.** A box instead of a link raised search use by 91% ([NN/g](https://www.nngroup.com/articles/search-visible-and-simple/)).
**Check.** `momo` at 1440 and 390 px.
**Nuance.** The 91% is from 2001; "50 items" is ours.

### SRCH-3 · Label, scope and results

**Rule.** The field has an accessible name, not only a placeholder, and searches everything by default. Results repeat the query in an editable field, with the count, the scope and filters as removable chips, and "Search everywhere" when scoped.
**Why.** Users overlook scope ([NN/g](https://www.nngroup.com/articles/search-visible-and-simple/)); applied filters must stay visible ([Baymard](https://baymard.com/blog/current-state-product-list-and-filtering)).
**Check.** `a11y`; `momo`.

### SRCH-4 · Few, useful suggestions

**Rule.** At most 10 suggestions on desktop and 4–8 on phones, no inner scrollbar. Drop any without good results. Emphasise the completed part. Mixed lists get group headers, query suggestions first, scope suggestions styled apart.
**Why.** Baymard's limits and grouping ([Baymard](https://baymard.com/blog/autocomplete-design)); dead-end suggestions are worse than none ([NN/g](https://www.nngroup.com/articles/site-search-suggestions/)).
**Check.** manual: run each suggestion.
**Nuance.** Timing (start after one or two characters, update in 100–300 ms) is our inference.

### SRCH-5 · Keyboard and combobox behaviour

**Rule.** Arrows move through suggestions and wrap; the focused one is copied into the field, editable; Enter submits; Esc closes, then clears. Use the ARIA combobox pattern (Base UI Combobox).
**Why.** Most sites fail to copy the suggestion into the field ([Baymard](https://baymard.com/blog/copy-search-suggestion-to-search-field)).
**Check.** `a11y`; manual: a keyboard pass.

### SRCH-6 · Zero results is a way on

**Rule.** Offer at least three of: "Did you mean", simpler queries with counts, categories, recent or popular items, a contact path. Scoped or filtered searches offer "Remove filters". Never only tips.
**Why.** Nearly half of sites fail here, and tips push users away ([Baymard](https://baymard.com/blog/no-results-page)).
**Check.** `spec`; manual: search for nonsense.

### SRCH-7 · Filters that tell the truth

**Rule.** Name the task each facet serves. Show counts, hide values that return nothing, show applied filters, keep them in the URL. On phones, a sheet with "Show N results".
**Why.** Facets cost effort, so confirm the need ([NN/g](https://www.nngroup.com/articles/filters-vs-facets/)).
**Check.** manual.
**Nuance.** Counts and hiding are inferences; Baymard's filter detail is paywalled.

### SRCH-8 · Command palette

**Rule.** A palette (Cmd/Ctrl+K), if any, searches navigation and actions, shows shortcuts, answers within about 100 ms per keystroke, and is never the only path.
**Why.** Palettes aid discovery; slow ones are abandoned ([Retool](https://retool.com/blog/designing-the-command-palette); [Superhuman](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/)).
**Check.** manual.
**Nuance.** Vendor evidence only.

## INPUT: input controls

### INPUT-1 · Match the input to how often and how precisely the value is entered

**Rule.** Sliders and wheels for occasional, approximate set-up values; text fields and typeable steppers for fast, repeated, precise entry. The spec records, per input, whether the exact value matters, its distance from a default, and how often it is entered, then follows the table or says why not.
**Why.** Sliders suit approximate values only ([NN/g](https://www.nngroup.com/articles/gui-slider-controls/)); steppers suit one common value ([NN/g](https://www.nngroup.com/articles/input-steppers/)); typing wins for precise values ([NN/g](https://www.nngroup.com/articles/date-input/)); design systems agree ([Apple HIG](https://developer.apple.com/design/human-interface-guidelines/sliders); [Maersk](https://designsystem.maersk.com/updates/articles/2026-03-19-sliders/)).
**Check.** `spec` (an input profile per field); `momo`.
**Nuance.** No source states the frequency rule; it combines precision, variability and heuristic #7. Wheels were not researched.

| The value is…                | Example            | Use                                 | Avoid                    |
| ---------------------------- | ------------------ | ----------------------------------- | ------------------------ |
| Approximate, set rarely      | price-range filter | Slider with live value plus a field | Slider alone             |
| Small integer near a default | guests             | Typeable stepper, min and max       | Dropdown of 1–50         |
| Precise, entered often       | order quantities   | Text field with `inputmode`         | Slider or wheel only     |
| Known distant date           | birth date         | Day, month, year fields             | Calendar only            |
| Near date or range           | booking            | Typeable calendar, presets          | No format hint           |
| Time, set rarely             | a reminder         | Picker plus typing                  | Wheel for frequent entry |
| One of 2–3                   | delivery speed     | Radios, segmented control           | Dropdown                 |
| One of many                  | country            | Combobox with type-ahead            | Long dropdown            |
| Formatted text               | phone, card        | One lenient field                   | Masks, split fields      |

**In the scaffold.** `SliderField` pairs a slider with a field for the exact value; `NumberField` is the typeable stepper. Wheel pickers were not researched: prefer a slider with a field.

### INPUT-2 · Sliders always have another way in

**Rule.** Show the value; labels above or beside, not below; arrow keys work; pair with a non-drag way to set it. Never for an exact value.
**Why.** The thumb hides labels ([NN/g](https://www.nngroup.com/articles/gui-slider-controls/)); WCAG 2.5.7 needs a non-drag alternative ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)); GOV.UK advises avoiding sliders ([GOV.UK](https://design-system.service.gov.uk/patterns/question-pages/)).
**Check.** `a11y`; manual.

### INPUT-3 · Steppers are typeable

**Rule.** For small integers near a strong default. Typeable; min, max and unit visible; ± disabled at limits and 44 px on phones. Not for large or varying values.
**Why.** NN/g's stepper guidance ([NN/g](https://www.nngroup.com/articles/input-steppers/)).
**Check.** `design:review → touch-target`; manual.
**Nuance.** 44 px is our reading of NN/g's "1 cm".

### INPUT-4 · Dates accept typing

**Rule.** Every date input accepts typing: a calendar for near dates and ranges, three fields for distant ones, no split dropdowns. Any separator; format shown as hint text.
**Why.** NN/g's date guidance ([NN/g](https://www.nngroup.com/articles/date-input/)).
**Check.** manual.

### INPUT-5 · Choice controls by count

**Rule.** Two or three options: radios. Up to about ten: radios or a native select. Many: a combobox. Grey out unavailable options.
**Why.** Radios beat dropdowns for few options ([NN/g](https://www.nngroup.com/articles/web-form-design/); [NN/g](https://www.nngroup.com/articles/drop-down-menus/)).
**Check.** `momo`.

### INPUT-6 · Defaults serve the user

**Rule.** Default to the most common, safest, cheapest value. No pre-selected paid add-ons or pre-ticked consent.
**Why.** 42% clicked the top result, and 34% still did when the top two were swapped; expensive defaults cost credibility ([NN/g](https://www.nngroup.com/articles/the-power-of-defaults/)).
**Check.** `momo`; ethics review (`docs/ETHICS.md`).

### INPUT-7 · Accept variants, without masks

**Rule.** Phone, card and postcode use one field that accepts spaces, separators and case, normalises silently and groups on display. No masks that block paste.
**Why.** Be liberal in what you accept (Postel, [Laws of UX](https://lawsofux.com/)); drop arbitrary formatting rules ([NN/g](https://www.nngroup.com/articles/web-form-design/)).
**Check.** manual: paste a formatted value.
**Nuance.** No research on masks was reviewed.

### INPUT-8 · Repeated entry works by keyboard

**Rule.** In grids and bulk edits, Enter or Tab advances, Esc reverts, and multi-row paste works.
**Why.** Frequent tasks need efficient paths ([NN/g](https://www.nngroup.com/articles/flexibility-efficiency-heuristic/)).
**Check.** manual.

## FORM: forms and validation

Forms that followed NN/g's guidelines got 78% error-free first submissions,
against 42% ([NN/g](https://www.nngroup.com/articles/web-form-design/)).

### FORM-1 · One column, labels above, no reset

**Rule.** One column, labels above fields, width hinting at length, submit under the last field. No Reset button.
**Why.** NN/g's form guidance ([NN/g](https://www.nngroup.com/articles/web-form-design/)).
**Check.** `momo`.

### FORM-2 · Labels stay visible

**Rule.** A visible label that stays after typing; a placeholder is never the label. Hint text is one sentence, tied with `aria-describedby`.
**Why.** Placeholder labels fail ([NN/g](https://www.nngroup.com/articles/web-form-design/); [Atlassian](https://atlassian.design/foundations/content)); screen readers read the whole hint ([GOV.UK](https://design-system.service.gov.uk/patterns/question-pages/)).
**Check.** `a11y`.

### FORM-3 · Ask only what you need

**Rule.** Never ask what the system knows or asked before. One full-name field. One or two optional fields at most.
**Why.** 42% typed their full name into "First name"; checkouts need 8 fields but average 11.3 ([Baymard](https://baymard.com/blog/checkout-flow-average-form-fields)).
**Check.** `spec` (a reason per field).

### FORM-4 · Mark optional fields, not required ones

**Rule.** "(optional)" on optional fields; no asterisks.
**Why.** GOV.UK's question pages ([GOV.UK](https://design-system.service.gov.uk/patterns/question-pages/)).
**Check.** `momo`.

### FORM-5 · Validate on blur, clear on fix

**Rule.** Validate when the user leaves a field, never before. Once in error, re-check on each keystroke and clear when valid. Validate again on submit.
**Why.** Baymard's inline-validation research ([Baymard](https://baymard.com/blog/inline-form-validation)).
**Check.** manual.
**Nuance.** react-hook-form `mode: 'onTouched'` matches.

### FORM-6 · Errors at the field and in a summary

**Rule.** Each error next to its field and in a top summary that links to it, same text in both, with a hidden "Error:" prefix. Keep the input. Never a toast only.
**Why.** GOV.UK's error message ([GOV.UK](https://design-system.service.gov.uk/components/error-message/)); toasts are poor for errors ([NN/g](https://www.nngroup.com/articles/indicators-validations-notifications/)).
**Check.** `a11y`; manual with a screen reader.

### FORM-7 · Types, input modes and autofill

**Rule.** Every field has the right `type`, `inputmode` and `autocomplete`; paste and password managers work.
**Why.** The system absorbs effort (`LAW-4`); never block paste ([Vercel](https://github.com/vercel-labs/web-interface-guidelines)).
**Check.** manual: grep for inputs without `autocomplete`.
**Nuance.** Our inference.

### FORM-8 · One thing per page, then check answers

**Rule.** Long or consequential flows ask one question per page, with a back link and "Continue", then a check-answers page with "Change" links. The final button names the action ("Send your claim form").
**Why.** GOV.UK's question pages and check answers ([GOV.UK](https://design-system.service.gov.uk/patterns/question-pages/); [GOV.UK](https://design-system.service.gov.uk/patterns/check-answers/)).
**Check.** `spec`.
**Nuance.** Validated on rarely used services; daily-use products may group questions.

## FLOW: flow playbooks

### FLOW-1 · Decide every flow

**Rule.** The plan marks each flow designed or not applicable, with a reason: first run, sign-up, sign-in, recovery, verification, empty states, search, filter, create/edit/delete with undo, settings, checkout, plan changes, invites, notifications, errors (validation, 404, 500, offline), confirmations, account deletion and export, cookie consent.
**Why.** A skipped flow should be a decision. Compiled from open taxonomies ([GOV.UK](https://design-system.service.gov.uk/patterns/); [UI-Patterns](https://ui-patterns.com/patterns); [Checklist Design](https://www.checklist.design/llms.txt)).
**Check.** `spec`.
**Nuance.** Not Page Flows' list, which could not be read.

### FLOW-2 · Every data-bound component has its states

**Rule.** Loading, empty (first run), empty (no match), error and success; offline where it applies. Never "empty" while loading. Errors keep data and offer a retry.
**Why.** "No records" during a load misinforms ([NN/g](https://www.nngroup.com/articles/empty-state-interface-design/)).
**Check.** `spec`; `/gallery/`.

### FLOW-3 · Sign-up at the moment of value

**Rule.** Let people use the product before an account where possible; ask when saving needs one. Ask for email and password, passkey or SSO; the rest later.
**Why.** 18% abandoned because an account was required ([Baymard](https://baymard.com/lists/cart-abandonment-rate)).
**Check.** `spec`.

### FLOW-4 · Sign-in and passwords

**Rule.** Password rules visible while typing, with live state. Show-password is a labelled button whose state is announced. Allow paste and managers; "Forgot password" by the field.
**Why.** Visible requirements ([NN/g](https://www.nngroup.com/articles/password-creation/)); strict rules hurt ([Baymard](https://baymard.com/blog/password-requirements-and-password-reset)); GOV.UK's toggle ([GOV.UK Technology blog](https://technology.blog.gov.uk/2021/04/19/simple-things-are-complicated-making-a-show-password-option/)).
**Check.** `a11y`; manual.
**Nuance.** Paste and managers are inferences; NIST was not reviewed.

### FLOW-5 · Destructive actions: undo first

**Rule.** Reversible: act and offer Undo. Irreversible: a dialog titled with the verb ("Delete project?"), naming the consequence, buttons repeating it, no default focus on it. Never confirm routine actions.
**Why.** Undo is stronger; routine confirmations get clicked through ([NN/g](https://www.nngroup.com/articles/confirmation-dialog/)).
**Check.** `momo`; manual.

### FLOW-6 · Notifications by kind

**Rule.** Passive messages: a toast or badge (`role="status"`) that never steals focus and stays about 5 s. Action-required: a banner or modal, never auto-dismissed. At most three toasts.
**Why.** NN/g's taxonomy; modals interrupt ([NN/g](https://www.nngroup.com/articles/indicators-validations-notifications/)).
**Check.** `a11y`; manual.
**Nuance.** The 5 s and three toasts are inferences.

### FLOW-7 · Settings

**Rule.** Common settings first, by goal; advanced behind one labelled disclosure. Show current values. Save explicitly. Destructive settings apart (`FLOW-5`).
**Why.** Most people keep defaults ([NN/g](https://www.nngroup.com/articles/the-power-of-defaults/)).
**Check.** `momo`.

### FLOW-8 · Pagination, load more, infinite scroll

**Rule.** Pagination for goal-directed results; "Load more" for browsing; infinite scroll only for feeds, keeping position on Back. Page and filters in the URL.
**Why.** Infinite scroll hurts finding and comparing ([NN/g](https://www.nngroup.com/articles/infinite-scrolling-tips/)).
**Check.** manual: Back from an item.

### FLOW-9 · Navigation

**Rule.** Top navigation for up to about seven items; left navigation for apps. Text labels, active state, breadcrumbs past two levels; most important item first, next most important last. No desktop hamburger. Mega menus open after a 0.5 s rest or on click.
**Why.** NN/g on navigation ([NN/g](https://www.nngroup.com/articles/vertical-nav/); [NN/g](https://www.nngroup.com/articles/mega-menus-work-well/)); first and last items are remembered (serial position, [Laws of UX](https://lawsofux.com/)).
**Check.** `momo` at 1440 and 390 px.

### FLOW-10 · Tables and dashboards

**Rule.** Sticky header, readable identifier first, numbers right-aligned in tabular figures, sortable columns, bulk actions, two inline row actions at most. Dashboards lead with three to five goal-linked metrics, each with a comparison.
**Why.** NN/g's data tables ([NN/g](https://www.nngroup.com/articles/data-tables/)).
**Check.** `momo`.
**Nuance.** Tabular figures and dashboard rules are inferences; see the `dataviz` skill.

### FLOW-11 · Checkout and payment

**Rule.** Total with fees early, guest checkout, eight fields or fewer, trust signals by the card fields. No surprise fees.
**Why.** Abandonment averages about 70%: extra costs 40%, card distrust 19%, forced accounts 18%, long checkout 17% ([Baymard](https://baymard.com/lists/cart-abandonment-rate)).
**Check.** `spec`; `momo`.

### FLOW-12 · System errors get a page

**Rule.** Field errors are for input only. Permission, service failure, 404, 500 and offline get a page or state saying what happened, whether data is safe, and what to do next.
**Why.** GOV.UK separates them ([GOV.UK](https://design-system.service.gov.uk/components/error-message/)); Atlassian's errors say what to do next ([Atlassian](https://atlassian.design/foundations/content/designing-messages/error-messages)).
**Check.** manual: force each failure.

### FLOW-13 · Pricing pages

**Rule.** Each plan shows price, period, currency and tax; features compare in consistent rows; one plan recommended, none pre-selected for cost.
**Why.** The defaults finding applies ([NN/g](https://www.nngroup.com/articles/the-power-of-defaults/)).
**Check.** `momo`; ethics review.
**Nuance.** Unsupported inference.

## COPY: microcopy

The evidence is guideline consensus; no A/B data on single rules was found.

### COPY-1 · Buttons say what happens

**Rule.** Verb first, naming the result ("Save changes"), sentence case, about four words; no bare "OK" or "Submit". An action keeps its name through a flow ("Publish", then "Published").
**Why.** Outcome-named actions ([NN/g](https://www.nngroup.com/articles/confirmation-dialog/); [GOV.UK](https://design-system.service.gov.uk/patterns/check-answers/); [Splunk](https://help.splunk.com/en/splunk-style-guide/ui-text-guidelines/button-labels)); consistent names ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)).
**Check.** `momo`; manual: grep for "Submit".

### COPY-2 · One message per kind of error

**Rule.** Reuse the label's words and vary by failure: empty ("Enter your email address"), format, length, range.
**Why.** GOV.UK writes one message per failure ([GOV.UK](https://design-system.service.gov.uk/components/error-message/)).
**Check.** manual: read the zod messages.

### COPY-3 · Words that don't belong in errors

**Rule.** No bare codes, "invalid", "oops", "sorry", exclamation marks, "An error occurred", blame or jokes.
**Why.** GOV.UK's words to avoid ([GOV.UK](https://design-system.service.gov.uk/components/error-message/)); NN/g on tone ([NN/g](https://www.nngroup.com/articles/error-message-guidelines/)).
**Check.** manual: grep strings.

### COPY-4 · Empty states invite action

**Rule.** Say what goes here and how to add it, with a verb button.
**Why.** Empty states should say how to fill them ([NN/g](https://www.nngroup.com/articles/empty-state-interface-design/)) and invite action ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)).
**Check.** `momo`.

### COPY-5 · The user's words

**Rule.** Labels use the user's vocabulary: "notifications", not "webhook config". The spec lists user terms against internal ones.
**Why.** Heuristic #2; Anthropic's example ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)); Lattice's tab names confuse newcomers ([G2](https://www.g2.com/products/lattice-lattice)).
**Check.** `spec`; `momo`.

### COPY-6 · Track errors to improve copy

**Rule.** Log each error shown (ID and field, never the value) and review the frequent ones.
**Why.** GOV.UK recommends it ([GOV.UK](https://design-system.service.gov.uk/components/error-message/)).
**Check.** manual.

### COPY-7 · An ellipsis means "more to fill in"

**Rule.** A menu item or button that opens a dialog asking for more input before it acts ends with an ellipsis ("Rename…", "Export as…"); one that acts at once, or only shows information, does not.
**Why.** Apple HIG, Menus: "Append an ellipsis to a menu item's label when the action requires more information before it can complete" ([Apple](https://developer.apple.com/design/human-interface-guidelines/menus)).
**Check.** `momo` (menus and buttons that open dialogs); manual.

## PERF: perceived performance

### PERF-1 · The response-time budget

**Rule.** Direct manipulation answers within 100 ms; every action is acknowledged within 400 ms. Past 1 s flow breaks; past 10 s attention goes.
**Why.** NN/g's limits ([NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/)); the Doherty threshold ([Laws of UX](https://lawsofux.com/doherty-threshold/)).
**Check.** manual: a throttled trace.

### PERF-2 · Choose the indicator by duration

**Rule.** Under 1 s, none; delay indicators 300–500 ms. Pages: a skeleton. One module: a spinner. Over 10 s: a determinate bar.
**Why.** Indicators by duration ([NN/g](https://www.nngroup.com/articles/skeleton-screens/)); delayed spinners ([Vercel](https://github.com/vercel-labs/web-interface-guidelines)).
**Check.** manual: throttle.
**Nuance.** The delay is our inference.

### PERF-3 · Honest skeletons

**Rule.** Static, matching the final layout; no frame-only skeletons; no shimmer under reduced motion.
**Why.** Frame-only skeletons look broken ([NN/g](https://www.nngroup.com/articles/skeleton-screens/)).
**Check.** `ux:check`; manual.

### PERF-4 · Optimistic UI with a way back

**Rule.** Optimistic for low-risk, frequent actions; never payments or irreversible deletes. On failure, revert, offer Retry, keep input. Call `useOptimistic`'s setter inside `startTransition`.
**Why.** React's semantics ([react.dev](https://react.dev/reference/react/useOptimistic)).
**Check.** manual: force a failure.
**Nuance.** No user research found.

### PERF-5 · Long jobs run in the background

**Rule.** Work over 10 s continues in the background and notifies when done.
**Why.** Ten seconds is the limit of attention ([NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/)).
**Check.** manual.

### PERF-6 · A stable layout

**Rule.** CLS 0.1 or less: images carry dimensions; fonts use the size-adjusted fallbacks (`docs/perf-playbook.md`).
**Why.** 0.1 is "good" ([web.dev](https://web.dev/articles/cls)); fallbacks prevent font shifts ([Chrome](https://developer.chrome.com/blog/font-fallbacks)).
**Check.** manual: a trace.

### PERF-7 · Once is once

**Rule.** While an action runs, pressing again (click, Enter, implicit submit, shortcut) does nothing, and the control keeps the focus and says it is busy: `<Button pending>`, not `disabled`, which drops the focus.
**Why.** Waiting invites a second press, and two requests can mean two charges or two accounts; GOV.UK guards its buttons against double clicks ([GOV.UK](https://design-system.service.gov.uk/components/button/)).
**Check.** manual: press twice, quickly, on a slow connection.

### PERF-8 · Waiting ends

**Rule.** Every wait on the network has a limit and an end the user sees: success, or a failure that keeps the input and offers to try again. A wait long enough to regret has Cancel.
**Why.** Ten seconds is the limit of attention ([NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/)); a request with no limit can leave a spinner for ever.
**Check.** manual: block the request and wait.
**Nuance.** No number for the limit is given by a source; choose it per action.

## MOTION: motion

### MOTION-1 · Motion explains a change

**Rule.** Animate where something came from, went, or changed. No decorative motion on frequent interactions.
**Why.** Animation gives feedback and orientation ([NN/g](https://www.nngroup.com/articles/animation-duration/)).
**Check.** manual.
**Nuance.** The orientation examples are our inference.

### MOTION-2 · Short, eased, shorter on exit

**Rule.** Use the DNA's role tokens (M3's names map onto them: `--duration-short` press, `--duration-medium` menu, `--duration-long` dialog; `--ease-standard`, `--ease-enter`, `--ease-exit`): a press `--duration-press` (100–160 ms), a tooltip `--duration-tooltip` (125–200), a menu or popover `--duration-menu` (150–250), a dialog or sheet `--duration-dialog` (200–500, the only role past 400), exits `--duration-exit`, about three quarters of the entrance. Ease out to enter and leave (`ease-out`), ease in and out to move something already on screen (`ease-in-out`), the drawer curve for sheets (`ease-drawer`); never `ease-in`, which makes the interface feel late. Overshoot (`--ease-enter` in the `lively` and `spring` motions) is for hover and first entrances, never for menus or dialogs.
**Why.** Most UI animation belongs in 100–400 ms; 500 ms drags ([NN/g](https://www.nngroup.com/articles/animation-duration/)). The role ranges and curves follow Emil Kowalski's animation skills ([emilkowalski/skills](https://github.com/emilkowalski/skills), MIT).
**Check.** `design:slop` `ease-in`, `long-transition`, `raw-duration` (a number of milliseconds instead of a role token), `raw-easing` (a curve written in place); `design:review` `motion-ease-in`, `motion-duration`; tokens pinned in `src/tests/design-dna.test.ts`.

### MOTION-3 · One orchestrated moment

**Rule.** One authored motion moment per page; no fade-up on every section or lift on every card.
**Why.** The generic default ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)).
**Check.** `design:review → motion-loops` (taste: three or more endless animations); `momo`.

### MOTION-4 · Reduced motion always wins

**Rule.** Under `prefers-reduced-motion`, remove movement and keep feedback: presses stop shrinking, popups stop growing, sheets stop sliding, but fades and colour changes stay (`motion-safe:`, `motion-reduce:transition-opacity`, `MotionConfig reducedMotion="user"`). Nothing that animates in may stay hidden when its animation is off. Auto-moving content over 5 s can be paused. Theme switches don't animate.
**Why.** WCAG 2.3.3 and 2.2.2 ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html); [W3C](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)); reduced motion means less movement, not less meaning ([emilkowalski/skills](https://github.com/emilkowalski/skills)); no transition on theme switch ([Rauno](https://github.com/raunofreiberg/interfaces)).
**Check.** `ux:check`; `design:review` `motion-hidden` (content left at opacity 0 with reduced motion on; below 1 % counts as 0, so Motion 15's mounting `opacity: 0.001` is caught too).

### MOTION-5 · Animate cheap properties

**Rule.** `transform` (and Tailwind v4's `translate`, `scale`, `rotate`) and `opacity`; never `transition: all`, which also animates what nobody meant to move. Width, height, margins and positions re-lay out the page every frame: animate them only where a component cannot avoid it (a measured accordion panel), with the reason in an ignore comment. Tailwind v4's `scale-*`, `translate-*` and `rotate-*` set their own properties, so `transition-[transform]` does not animate them: name `scale` or `translate`, or use `transition-transform`.
**Why.** Compositor-only properties ([Vercel](https://github.com/vercel-labs/web-interface-guidelines)); the v4 properties are in [Tailwind's docs](https://tailwindcss.com/docs/scale).
**Check.** `design:slop` `transition-all`, `layout-transition`, `transform-transition`; `design:review` `motion-all`, `motion-layout`.

### MOTION-6 · Animate by frequency

**Rule.** The more often something happens, the less it moves. Keyboard actions (shortcuts, arrow keys in a list, the command palette's results) and actions done a hundred times a day get no animation or a colour change only; occasional ones (a menu, a dialog) get a short, standard motion; rare ones (the first run, a finished upload) may get the page's one moment (`MOTION-3`).
**Why.** An animation seen once delights; seen a hundred times it is a delay ([emilkowalski/skills](https://github.com/emilkowalski/skills)); frequent interactions should stay quiet ([NN/g](https://www.nngroup.com/articles/animation-duration/)).
**Check.** `momo`.

### MOTION-7 · Grow from the trigger, never from nothing

**Rule.** A popup grows from what opened it: `origin-[var(--transform-origin)]` (Base UI sets it on the positioner). Start at `scale-95` with `opacity-0`, never at `scale(0)`. A pressed button scales to 0.97 (`active:scale-[0.97]`) over `--duration-press`. Dialogs, which belong to no trigger, grow from their centre.
**Why.** Nothing real appears from nothing; a small scale from the right origin reads as the same object opening ([emilkowalski/skills](https://github.com/emilkowalski/skills); [Base UI](https://base-ui.com/react/handbook/animation)).
**Check.** `design:slop` `scale-from-zero`; `momo`.

### MOTION-8 · Interruptible

**Rule.** UI state changes use CSS transitions (or springs in `motion/react`), which reverse from where they are when the state flips; keyframe animations restart from the beginning. Keep `@keyframes` for loops and one-off moments. An exit must never block the next entrance or input.
**Why.** Transitions retarget mid-flight; keyframes do not ([emilkowalski/skills](https://github.com/emilkowalski/skills); [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transitions/Using_CSS_transitions)).
**Check.** `momo`.

### MOTION-9 · Hover only where there is hover

**Rule.** A hover that moves something is gated to devices that hover (`@media (hover: hover) and (pointer: fine)`; Tailwind v4's `hover:` already is). Move a child (an icon, an arrow), not the target under the pointer, so the hit area does not slide away. No hover or focus moves what is around it: no border, padding or font weight that appears only then.
**Why.** Touch fires `:hover` on tap and leaves it stuck; a moving target makes the pointer flicker on its edge ([emilkowalski/skills](https://github.com/emilkowalski/skills); [Tailwind](https://tailwindcss.com/docs/hover-focus-and-other-states#hover-focus-and-active)).
**Check.** `design:slop` `ungated-hover-motion`; `design:review` `hover-shift` (and `hover-unmeasured` for controls it could not try); `momo`.

### MOTION-10 · Stagger lightly, never in the way

**Rule.** A list that enters at once may stagger 30–80 ms per item, capped at about six items; the rest arrive together. Content is usable while it animates, and nothing waits for an animation to finish before taking input.
**Why.** A short stagger shows order; a long one is a queue ([emilkowalski/skills](https://github.com/emilkowalski/skills); [Material motion](https://m3.material.io/styles/motion/overview)).
**Check.** `momo`.

### MOTION-11 · A gesture is the finger, then physics

**Rule.** For anything people drag or swipe: while the finger is down the element is the finger, 1:1 from where it was grabbed, with no transition. On release, decide by distance or speed, so a quick flick counts however short, and leave at the speed of the gesture. Past the end it resists instead of stopping dead. What depends on the gesture (the backdrop) follows its progress. It leaves by the edge it came from. Every gesture has a button that does the same (`A11Y-5`). Use a component that already does this: `Sheet` (Base UI's Drawer) for panels; hand-write a gesture only when none covers it.
**Why.** Movement that starts from the finger's position and speed reads as direct handling; a distance-only threshold makes a flick feel ignored ([emilkowalski/skills](https://github.com/emilkowalski/skills), `apple-design` and `gestures`, after Apple's [Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/)).
**Check.** `tests/visual/sheet-gestures.spec.ts` for `Sheet`; `momo`; test new gestures with real touch events, because a browser sends no `click` after a touch drag and a simulated one hides that.
**Nuance.** Bounce stays out of sheets and dialogs (`MOTION-2`), also after a flick: our choice, Apple allows a little.

## A11Y: accessibility floor

A hard gate: WCAG 2.2 AA, never traded for a look. WCAG 2.x stays the gate
while WCAG 3's contrast method is undecided
([Roselli](https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html)).
Baseline: `docs/foundation/accessibility.md`.

### A11Y-1 · Accessibility is outside the average

**Rule.** When options are scored, contrast, focus, reduced motion and target size are pass or fail, not weights.
**Why.** The 2025 Awwwards Site of the Year scored 7.00 on accessibility, its lowest mark ([Awwwards](https://www.awwwards.com/sites/lando-norris)).
**Check.** `spec`; `a11y`.

### A11Y-2 · Contrast in both themes

**Rule.** Text 4.5:1 (large 3:1) in light and dark, including on tints and images; a control's only boundary 3:1.
**Why.** WCAG 2.2 AA (1.4.3, 1.4.11), as `docs/foundation/accessibility.md` sets it; review checklists test it ([OneRedOak](https://raw.githubusercontent.com/OneRedOak/claude-code-workflows/main/design-review/design-review-agent.md)).
**Check.** `ux:check`; `a11y`; manual over images; `design:review → contrast` (error: rendered text, axe-core), `contrast-unmeasured` (taste: text on an image or gradient).

### A11Y-3 · Focus is always visible

**Rule.** A `:focus-visible` indicator of 2 px or more at 3:1 on every interactive element, that survives forced colours: hide the outline with `outline-hidden`, never `outline-none`. A control's only edge (text field, select, switch track) is 3:1 too.
**Why.** A standard review item ([OneRedOak](https://raw.githubusercontent.com/OneRedOak/claude-code-workflows/main/design-review/design-review-agent.md)); WCAG 1.4.11 Non-text Contrast; HIG Color: "Avoid using only color to indicate focus" ([Apple](https://developer.apple.com/design/human-interface-guidelines/color)); M3 separates the control `outline` from the decorative `outline-variant`.
**Check.** `design:slop → outline-none` (error); `src/tests/ux-contrast.test.ts` and the DNA's non-text pairs (input and ring at 3:1); `a11y`; manual: Tab through, also with forced colours.

### A11Y-4 · Colour is never the only signal

**Rule.** Errors, status, selection and links also carry text, icon or shape.
**Why.** WCAG 1.4.1; error indicators should be redundant ([NN/g](https://www.nngroup.com/articles/error-message-guidelines/)).
**Check.** manual: greyscale.
**Nuance.** One colour, one meaning (HIG Color): a seeded design DNA keeps its brand hue at least 20 degrees from the destructive red, so a primary button never reads as Delete (`src/tests/hig-m3-a11y.test.ts`). A red brand is still a choice: pass it with `--accent`.

### A11Y-5 · Keyboard and pointer alternatives

**Rule.** Every task works by keyboard in logical order; composite widgets follow ARIA patterns. Dragging has a single-click alternative. `VIS-9`'s 24 px floor is never waived.
**Why.** WCAG 2.1.1, 2.5.7, 2.5.8 ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)).
**Check.** `a11y`; manual.

### A11Y-6 · Names, labels and structure

**Rule.** Every control has an accessible name; icon buttons an `aria-label`; images alt text; dialogs a title; pages landmarks.
**Why.** The shadcn skill requires dialog titles ([shadcn skill](https://github.com/shadcn-ui/ui/blob/main/skills/shadcn/SKILL.md)).
**Check.** `a11y`.

### A11Y-7 · Reflow, zoom and text spacing

**Rule.** Works at 320 px, at 200% text and with 1.4.12 spacing. No text is cut off without an ellipsis or a way to read the rest. Never disable zoom.
**Why.** WCAG 1.4.10, 1.4.4, 1.4.12 ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html); [W3C](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)).
**Check.** `design:review` `overflow-x`, `text-clipped`; manual.

### A11Y-8 · What leaves hands on the focus

**Rule.** When the focused thing is removed or hidden (a chip, a row, a toast, a bar), the focus moves to the next one, the previous one or the control that added them, never to `<body>`; and the change is announced in a status region, also the second time.
**Why.** WCAG 2.4.3 and 4.1.3 ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html); [W3C](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)). `use-focus-after-removal` and `use-announcer` in `src/components/ui/` do both.
**Check.** manual: remove every item by keyboard and listen.

## GLASS: translucent surfaces

Glass is a depth option of the design DNA (`depth: glass`), not a style to
sprinkle. Evidence: `glass-and-platforms/notes/glass_ui.md` in the scaffold's
research (linked at the top of this file).

### GLASS-1 · Glass is chrome, never content

**Rule.** Use `.glass` only on the layer that floats over content: the header (an inset capsule with a lit rim in the `glass` direction), menus, popovers, dialogs, sheets, toasts, a toolbar over media; `.glass-clear` only for small labels over the brand's own hero art. Cards, tables, forms and running text sit on solid surfaces. One or two glass surfaces per screen; never glass on glass.
**Why.** Apple's HIG keeps Liquid Glass to the controls and navigation layer: "Don't use Liquid Glass in the content layer", and use it sparingly ([HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)). NN/g judged the 2025 release as putting spectacle before usability ([NN/g, Oct 2025](https://www.nngroup.com/articles/liquid-glass/)).
**Check.** `design:slop` → `glass-everywhere` | momo.

### GLASS-2 · The opacity is computed, never eyeballed

**Rule.** Don't hand-write `bg-*/NN backdrop-blur`. Use `.glass`: the design DNA computes its opacity per theme so foreground text clears 4.5:1 over a black and over a white backdrop, plus a small margin, never below 45%. Over the brand's own hero art only, `.glass-clear` is computed against the art's known colours instead, so it can be far more transparent.
**Why.** A blur keeps what is behind between black and white, so those two are the worst cases. Ink text needs about 47–59% tint; Apple's 35% dimming layer gives white text 2.44:1 over white; a common `bg-white/10` card gives 1.0:1; Infinum measured 1.5:1 on Liquid Glass. Microsoft's Acrylic sits at 0.85 (light) and 0.96 (dark) luminosity ([WinUI source](https://github.com/microsoft/microsoft-ui-xaml)).
**Check.** `design:slop` → `glass-contrast` | `npm run test` (every DNA × hue × neutral × harmony).
**Nuance.** The floor (45%) and margin (4 points) are ours: glass should show what passes behind it (owner's choice of option C, #341, December 2026). The computed minimums are arithmetic, not a user study.

### GLASS-3 · Full ink on glass

**Rule.** On glass, text and icons use the foreground colour. Muted text, links and accent-coloured labels go elsewhere; colour goes on the background of the primary action. `.glass` promotes muted text to full ink automatically.
**Why.** Apple puts colour on the background of primary actions, not on their text ([HIG: Color](https://developer.apple.com/design/human-interface-guidelines/color)); Microsoft says not to put accent-coloured text or links on Acrylic. A mid grey cannot reach 4.5:1 at any tint over an unknown backdrop.
**Check.** momo.

### GLASS-4 · Every way back to solid

**Rule.** Glass turns solid under `prefers-reduced-transparency`, `prefers-contrast: more`, `forced-colors`, where `backdrop-filter` is unsupported, and when the app sets `<html data-glass="off">`. Offer that switch in settings.
**Why.** `prefers-reduced-transparency` works only in Chromium (Firefox behind a flag, Safari not at all), so Safari users have no other way out ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency)). Apple, Microsoft and Google all added transparency controls in 2025–2026 (iOS 26.1's Clear/Tinted switch; an iOS 27 slider, reported by press).
**Check.** `npm run test` (global.css) | manual: toggle the setting and the switch.

### GLASS-5 · Glass has a performance budget

**Rule.** Keep blur radii at 24 px or less and glass surfaces small: on one screen, at most 3 blurred surfaces covering at most 25% of it. None on long scrolling lists; never animate the blur. Test scrolling on a low-end phone. Don't give a glass element's ancestor `opacity` below 1, a `filter`, a mask or a blend mode: it becomes the backdrop root and the blur stops working.
**Why.** One Firefox bug measured about 24 ms of GPU per frame with the blur on against about 2 ms off; Microsoft calls Acrylic GPU-intensive; Android added a setting to turn blur off ([MDN: backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter)).
**Check.** `design:review` `glass-budget` (count and area) | manual (performance panel) | momo.

### GLASS-6 · Refraction is decoration, and Apple's assets are Apple's

**Rule.** SVG displacement ("liquid") refraction inside `backdrop-filter` works only in Chromium: the plain frosted surface must stand alone. Don't ship SF fonts, SF Symbols or Apple UI-kit assets, and don't call the feature "Liquid Glass".
**Why.** Browser support data on `backdrop-filter: url()`; Apple's font licence forbids use in website content.
**Check.** manual.

## PLAT: platforms and design systems

How a project behaves where it runs: browser, installed PWA, Tauri desktop
(macOS, Windows, Linux) or Tauri Android. Evidence: `glass-and-platforms/notes/`
in the scaffold's research (Apple HIG and platform adaptation, Material and
Android, design systems).

### PLAT-1 · Brand the look, keep the behaviour native

**Rule.** Scrolling, text editing, back navigation, system dialogs, pickers and form controls behave as the host platform expects. Identity lives in colour, the heading face, illustration, layout and voice.
**Why.** Apple's Branding guidance (Sept 2026): use the accent sparingly, a custom font for headings and the system font for body text, familiar components with familiar sizing, placement and behaviour, and defer to content ([HIG: Branding](https://developer.apple.com/design/human-interface-guidelines/branding)). Flutter's adaptive guidance draws the same line: OS behaviours match the platform, tab bars may follow the brand ([Flutter](https://docs.flutter.dev/ui/adaptive-responsive/platform-idioms)). See `HEU-4`.
**Check.** momo.
**Nuance.** Evidence that users penalise a non-native look is thin and old; behaviour mismatches (back, scroll, text selection) are the ones people notice.

### PLAT-2 · Targets per platform

**Rule.** 24 px minimum everywhere; 44 × 44 pt for touch on iOS; 48 × 48 dp on Android. At phone width make the main controls 48 px so one size serves both. Pointer-first desktop UI may go down to 28 pt (macOS), with `@media (pointer: fine)`.
**Why.** WCAG 2.2 SC 2.5.8; Apple HIG (44 pt, minimum 28; macOS 28, minimum 20); Android accessibility guidance (48 dp) ([Android](https://developer.android.com/guide/topics/ui/accessibility/apps)).
**Check.** `design:review` → `target-size`, `touch-target` (44 px by default; run `npm run design:review -- --touch-target 48` when the project ships on Android).

### PLAT-3 · Edge to edge, inside the safe area

**Rule.** The generated layouts set `viewport-fit=cover`. Fixed and sticky bars then pad themselves with `env(safe-area-inset-*)`: the header clears the status bar, the feedback button clears the gesture bar, the body clears side insets. Nothing interactive sits under a notch, the status bar or the gesture bar.
**Why.** Android 15 enforces edge-to-edge for apps targeting API 35 and removes the opt-out at API 36; Google Play requires API 36 since 2026-08-31. WebView passes the insets to CSS from M136 (full-screen) and M144 (all WebViews); Chrome 135 can draw under the gesture bar ([Android: edge-to-edge](https://developer.android.com/develop/ui/views/layout/edge-to-edge)).
**Check.** manual on a device or emulator, portrait and landscape.
**Nuance.** Older WebViews report no insets: keep the `env(…, 0px)` fallbacks.

### PLAT-4 · Back means back

**Rule.** On Android the back gesture first closes the top sheet, dialog or menu, then goes back in history. Never trap it; never exit the app from a screen that is not the root. In Tauri Android handle `onBackButtonPress` (`@tauri-apps/api` 2.9).
**Why.** Predictive back is on by default for apps targeting API 36, and the old hooks (`onBackPressed`, `KEYCODE_BACK`) no longer fire ([Android: predictive back](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture)).
**Check.** manual.
**Nuance.** No Google source covers predictive back for web content or PWAs; this rule applies the native one.

### PLAT-5 · Navigation by window size

**Rule.** Compact width (under 600 px) → a bottom navigation bar with 3–5 labelled destinations. Medium (600–840) → a navigation rail. Expanded (840 and up) → a rail or a sidebar. Keep text labels on every destination. The size classes are variants: `medium:` (600), `expanded:` (840), `large:` (1200), `extra-large:` (1600), beside Tailwind's `sm:` … `2xl:`, which keep their values.
**Why.** Android's window size classes (600 / 840 / 1200 / 1600 dp) and Google's default of a bottom bar when width or height is compact, a rail otherwise ([Android: window size classes](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes)). Google's own Material 3 Expressive studies found that removing labels hurt usability. Apple: a tab bar on iPhone, a sidebar on iPad and Mac.
**Check.** momo at 390, 768 and 1440.

### PLAT-6 · Text that scales

**Rule.** Sizes in `rem`, no fixed heights on text containers, layouts that survive 200 % text (browser zoom, Android font scale, iOS Dynamic Type in a WebView). Body text 16 px or more for reading; 14 px is acceptable in dense tools; 19 px for public services.
**Why.** Apple asks apps to let people enlarge text to at least 200 %; Android scales large text nonlinearly since Android 14 and asks for testing at 200 %; WCAG SC 1.4.4. Body sizes converge across systems at 14/20 (tools), 16/24 (reading) and 19/25 (GOV.UK).
**Check.** `design:review` → `body-size` | manual at 200 %.
**Nuance.** CSS `env(preferred-text-scale)` is new (MDN, Nov 2026); don't depend on it yet.

### PLAT-7 · Fonts you may ship

**Rule.** Never serve SF Pro or SF Compact, Segoe UI, Adobe Clean, GDS Transport or Atlassian Sans. For a native feel use the system stack (`system-ui, -apple-system, 'Segoe UI Variable', 'Segoe UI', Roboto, sans-serif`; on Windows name Segoe UI Variable explicitly). Brand faces come from the DNA's OFL pairings.
**Why.** Apple's licence forbids SF fonts in website content and on other platforms; Segoe UI and Adobe Clean are proprietary; GDS Transport is for service.gov.uk only.
**Check.** `design:slop` → `default-font` flags `system-ui` as the main face: silence it with a reason when the spec chose a native feel.

### PLAT-8 · Packaged desktop windows look at home

**Rule.** In Tauri desktop builds keep the system title bar unless the spec needs an overlay. With an overlay: on macOS keep the traffic lights (`titleBarStyle: Overlay`, room on the left); on Windows a 32 px title bar (48 px with search or an account picture); always an empty area to drag. Give macOS a real app menu (the first submenu becomes the app menu; Tauri's default one is enough until the product has commands, see `docs/runbooks/tauri-desktop.md`) and Cmd shortcuts; Ctrl on Windows and Linux; on GNOME, header-bar actions at the start, title in the centre, menus at the end. Window effects (vibrancy, Mica, Acrylic, Liquid Glass on macOS 26+) go behind chrome only, and do nothing on Linux.
**Why.** Tauri v2 window configuration ([Tauri](https://v2.tauri.app/reference/config/)); Windows title bar guidance ([Microsoft](https://learn.microsoft.com/en-us/windows/apps/design/basics/titlebar-design)); GNOME HIG.
**Check.** manual on each OS.

### PLAT-9 · Installed web apps

**Rule.** `display: standalone`; a `theme-color` that matches the header in each theme (generated layouts carry `data-light` and `data-dark` on the tag, set from the design DNA's background; the layout script and `src/stores/theme.ts` switch it with the theme, including a manual toggle that differs from the OS); maskable icons for Android. On iOS add `apple-touch-icon` and `apple-touch-startup-image`; there is no install prompt. Use `@media (display-mode: standalone)` to hide "install" UI and to show an in-app back where the browser's is gone.
**Why.** Since iOS 26 every site added to the Home Screen opens as a web app; iOS supports only the `standalone` and `browser` modes, has no `beforeinstallprompt`, ignores maskable icons, and allows push and badging only once installed ([FIRT, Oct 2026](https://firt.dev/notes/pwa-ios/)).
**Check.** manual | Lighthouse.

### PLAT-10 · Honour the user's settings

**Rule.** Respect `prefers-color-scheme`, `prefers-reduced-motion` (`MOTION-*`), `prefers-contrast: more` (the scaffold promotes muted text and firms up borders), `forced-colors` (keep a transparent outline so the focus ring survives), `prefers-reduced-transparency` (`GLASS-4`) and `pointer: coarse` (larger targets).
**Why.** Support is broad for all but reduced transparency ([MDN: media features](https://developer.mozilla.org/en-US/docs/Web/CSS/@media)). The major systems converge on a 2 px focus ring at 3:1 on `:focus-visible`, with a transparent outline for forced-colours mode.
**Check.** `npm run ux:check` | `npm run a11y` | manual with each setting.
**Nuance.** Theme: with no stored choice the page follows the system appearance live, and picking the appearance the system already shows goes back to following it (HIG Dark Mode). Shortcut hints show ⌘ on Apple platforms and Ctrl elsewhere (HIG Keyboards; `src/lib/mod-key.ts`).

### PLAT-11 · Borrow rules, not faces

**Rule.** Use the major design systems as evidence: their numbers, patterns and research, cited. Never copy a system's font, signature hue and signature shape together. Respect the licences: Carbon, Fluent, Primer, Spectrum tokens, GOV.UK and USWDS are permissive; Polaris and Atlassian restrict reuse whatever npm says; SLDS icons are CC BY-ND.
**Why.** Design systems notes (licence matrix and fingerprints); `docs/design/directions.md` lists the fingerprints.
**Check.** `design:dna` (the clone check moves a seeded hue off Carbon's fingerprint) | momo for the rest.

### PLAT-12 · "Material" means Material's numbers on our components

**Rule.** Every control shows hover, focus and press with the `state-layer` utility (a veil of the content colour: `--state-hover` 8 %, `--state-focus` 10 %, `--state-pressed` 10 %, `--state-dragged` 16 %), never by changing its fill; disabled controls fade to `--state-disabled`. Apple: always include a press state for a custom button. When a spec asks for a Material feel, apply Material's values on the scaffold's Base UI components and the DNA's tokens: state layers (the values above; disabled content 38 % and container 12 % via `--state-disabled-content` and `--state-disabled-container`), the shape scale (0, 4, 8, 12, 16, 20, 28, 32, 48 dp, full), spring motion (`motion: spring`). Don't install Material Web or a second component library.
**Why.** The values come from Google's Compose Material 3 token files (Apache-2.0). Material Web has been in maintenance mode since June 2024, with no Expressive components.
**Check.** momo.
**Nuance.** `@material/material-color-utilities` 0.4.0 fails to import in plain Node (extensionless ESM imports): generate schemes at build time through a bundler, or keep the DNA's own colour engine.

## Sources and licences

Rules are in our own words; short fragments are quoted and linked.

- **NN/g**, **Baymard**: copyright (Baymard's detail behind Premium). Paraphrase and link.
- **Laws of UX**: CC BY-NC-ND 4.0 per [its info page](https://lawsofux.com/info/), though the law pages showed no notice. Name, paraphrase, link; never copy.
- **GOV.UK Design System**: content OGL v3.0 except where otherwise stated, © Crown copyright; code MIT ([govuk-frontend](https://github.com/alphagov/govuk-frontend)). Adapted with the attribution below; no branding or crown (OGL's logo exclusion was not verified).
- **USWDS**: public domain in the US, CC0 worldwide, fonts excepted (read from mirrors); not used here. **Atlassian, Polaris**: content licence not determined; link only.
- **W3C**: cited; licence not reviewed.
- **Emil Kowalski's skills** ([emilkowalski/skills](https://github.com/emilkowalski/skills)) MIT, `MOTION-2` and `MOTION-4`–`MOTION-11`: paraphrased with attribution. **Taste Skill** ([Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill)) MIT: ideas only. **Playwright MCP and CLI** Apache 2.0: tools, not text.
- **Anthropic** skill Apache 2.0, cookbook MIT; **impeccable** Apache 2.0; **Vercel** MIT; **shadcn skill** MIT: paraphrased with attribution. **Rauno Freiberg**: no licence found; paraphrase only.
- **Splunk, Apple, Maersk, react.dev, web.dev, Chrome, research papers, vendor and opinion posts**: terms not reviewed; link only, figures cited.
- **Apple HIG, Android Developers, Microsoft Learn, Tauri, MDN, FIRT** (`GLASS-*`, `PLAT-*`): documentation under their sites' terms; paraphrased, linked, values cited. **Google's Compose Material 3 tokens** and **@material/material-color-utilities**: Apache-2.0. **Fluent UI** MIT, **Carbon** Apache-2.0, **Primer** MIT, **Spectrum tokens** Apache-2.0; **Polaris** and **Atlassian** restrict reuse; **SLDS** icons CC BY-ND (see `glass-and-platforms/notes/design_systems.md`).

**GOV.UK attribution.** `LAW-3`, `LAW-7`, `INPUT-2`, `FORM-2`, `FORM-4`,
`FORM-6`, `FORM-8`, `FLOW-1`, `FLOW-4`, `FLOW-12`, `COPY-1`, `COPY-2`,
`COPY-3` and `COPY-6` adapt guidance from the
[GOV.UK Design System](https://design-system.service.gov.uk/) and the GOV.UK
Technology blog. Contains public sector information licensed under the
[Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
© Crown copyright.

**Gaps.** Rules resting partly on our inference: `STAGE-5`, `SRCH-1`, `SRCH-4`,
`SRCH-7`, `SRCH-8`, `INPUT-7`, `FORM-7`, `FLOW-4`, `FLOW-6`, `FLOW-10`,
`FLOW-13`, `PERF-2`, `PERF-4`, `MOTION-1`. Sources and how to add one:
`docs/design/references.md`.
