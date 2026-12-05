# Agentic UI generation: making coding agents produce distinctive web UI (state of the art, late 2026)

Research date: 2026-12-04. Primary sources were read directly (raw GitHub files, official docs) wherever possible. GitHub's REST API was blocked in this session, so commit dates come from the GitHub web commit list and file contents come from raw.githubusercontent.com. "Unverified" marks anything seen only second-hand.

---

## 1. Anthropic's frontend-design skill + Anthropic blog/cookbook guidance (distributional convergence)

### Takeaway
Anthropic's `frontend-design` skill (Apache 2.0) has gone through three major versions. The Dec 2025 version said "be bold, avoid Inter and purple gradients." The Jun 2026 and Sep 2026 versions are more process-driven: ground the design in the subject, list the *named convergence clusters* (including the cream/serif/terracotta look the first version helped create), write a compact token plan, check it against "what would I produce for any similar prompt?", spend boldness in one place, and self-critique with screenshots. The Nov 2025 blog and cookbook (MIT) supply the "distributional convergence" framing and a ~400-token reusable prompt.

### Cited Findings
**Blog post: "Improving frontend design through Skills" (Nov 12, 2025)**
- Authors: Prithvi Rajasekaran, Justin Wei, Alexander Bricken (Anthropic Applied AI), with Molly Vorwerck and Ryan Whitehead. The post blames generic output on "distributional convergence": safe design choices dominate the training data, so "Without direction, Claude samples from this high-probability center." — [Claude blog](https://www.claude.com/blog/improving-frontend-design-through-skills)
- Guidance by dimension. Typography: "Use extremes: 100/200 weight vs 800/900, not 400 vs 600" and "Pick one distinctive font, use it decisively." Colour: "Dominant colors with sharp accents outperform timid, evenly-distributed palettes", with IDE themes and cultural aesthetics as sources. Motion: "one well-orchestrated page load with staggered reveals (animation-delay)". Backgrounds: "Create atmosphere and depth rather than defaulting to solid colors." — [Claude blog](https://www.claude.com/blog/improving-frontend-design-through-skills)
- Fonts to avoid: Inter, Roboto, Open Sans, Lato, Arial, system fonts. The post also notes that Space Grotesk keeps recurring across generations despite instructions. Suggested alternatives: JetBrains Mono, Fira Code, Space Grotesk (code); Playfair Display, Crimson Pro (editorial); IBM Plex, Source Sans 3 (technical); Bricolage Grotesque, Newsreader (distinctive). — [Claude blog](https://www.claude.com/blog/improving-frontend-design-through-skills)
- Reported results (qualitative, vendor-reported): a typography-only prompt "also seemed to improve other design aspects". Before/after pairs cover a SaaS landing page, a blog and an admin dashboard. The companion `web-artifacts-builder` skill uses React + Tailwind + shadcn/ui bundled to one HTML file via Parcel. — [Claude blog](https://www.claude.com/blog/improving-frontend-design-through-skills)

**Cookbook `coding/prompting_for_frontend_aesthetics.ipynb` (repo licence MIT, © 2023 Anthropic)**
- Three strategies "that consistently produce better results": (1) guide specific design dimensions (typography, colour, motion, backgrounds) one at a time, (2) reference design inspirations such as IDE themes and cultural aesthetics "without being overly prescriptive", (3) call out common defaults explicitly. — [Cookbook notebook](https://github.com/anthropics/claude-cookbooks/blob/main/coding/prompting_for_frontend_aesthetics.ipynb); [cookbook LICENSE (MIT)](https://github.com/anthropics/claude-cookbooks/blob/main/LICENSE)
- The `DISTILLED_AESTHETICS_PROMPT` (`<frontend_aesthetics>` block) opens: "You tend to converge toward generic, 'on distribution' outputs… this creates what users call the 'AI slop' aesthetic." Its avoid-list: "Overused font families (Inter, Roboto, Arial, system fonts); Clichéd color schemes (particularly purple gradients on white backgrounds); Predictable layouts and component patterns; Cookie-cutter design that lacks context-specific character." It closes: "Vary between light and dark themes, different fonts, different aesthetics. You still tend to converge on common choices (Space Grotesk, for example) across generations… it is critical that you think outside the box!" — [Cookbook notebook](https://github.com/anthropics/claude-cookbooks/blob/main/coding/prompting_for_frontend_aesthetics.ipynb)
- The isolated `TYPOGRAPHY_PROMPT` (`<use_interesting_fonts>`). Never use Inter, Roboto, Open Sans, Lato, system fonts. Impact choices: Code (JetBrains Mono, Fira Code, Space Grotesk); Editorial (Playfair Display, Crimson Pro, Fraunces); Startup (Clash Display, Satoshi, Cabinet Grotesk); Technical (IBM Plex, Source Sans 3); Distinctive (Bricolage Grotesque, Obviously, Newsreader). Pairing principle: "High contrast = interesting. Display + monospace, serif + geometric sans". "Size jumps of 3x+, not 1.5x". "State your choice before coding." There is also a theme-lock example, `SOLARPUNK_THEME_PROMPT`, for keeping one aesthetic consistent across generations. — [Cookbook notebook](https://github.com/anthropics/claude-cookbooks/blob/main/coding/prompting_for_frontend_aesthetics.ipynb)

**Skill: `anthropics/skills/skills/frontend-design/SKILL.md`. Licence: Apache 2.0 (`LICENSE.txt` in the skill folder)**
- Repo statement: "Many skills in this repo are open source (Apache 2.0)". The document skills (docx/pdf/pptx/xlsx) are the source-available exception. — [anthropics/skills README](https://github.com/anthropics/skills/blob/main/README.md); [frontend-design LICENSE.txt](https://github.com/anthropics/skills/blob/main/skills/frontend-design/LICENSE.txt)
- Commit history for the folder: Dec 1, 2025 (#129, move into `skills/`); Dec 4, 2025 (#134); **Jun 9, 2026 "Update frontend-design skill" (#1293, SHA 2235be7)**; **Sep 3, 2026 "Update frontend-design skill to avoid generic design defaults" (#1713, SHA 41bbe19)**. — [GitHub commits](https://github.com/anthropics/skills/commits/main/skills/frontend-design)
- **Dec 2025 version (~580 words).** "Design Thinking" asks for Purpose, Tone ("Pick an extreme: brutally minimal, maximalist chaos, retro-futuristic, organic/natural, luxury/refined, playful/toy-like, editorial/magazine, brutalist/raw, art deco/geometric, soft/pastel, industrial/utilitarian"), Constraints and Differentiation ("What's the one thing someone will remember?"). The guidelines cover Typography (pair a distinctive display font with a refined body font), Color & Theme, Motion, **Spatial Composition** ("Unexpected layouts. Asymmetry. Overlap. Diagonal flow. Grid-breaking elements. Generous negative space OR controlled density.") and **Backgrounds & Visual Details** ("gradient meshes, noise textures, geometric patterns, layered transparencies, dramatic shadows, decorative borders, custom cursors, and grain overlays"). Rules: "NEVER converge on common choices (Space Grotesk, for example) across generations"; "Match implementation complexity to the aesthetic vision." — [SKILL.md @00756142](https://github.com/anthropics/skills/blob/00756142ab04c82a447693cf373c4e0c554d1005/skills/frontend-design/SKILL.md)
- **Jun 2026 version (~1,330 words).** It adds "For calibration: AI-generated design right now clusters around three looks: (1) a warm cream background (near #F4F1EA) with a high-contrast serif display and a terracotta accent; (2) a near-black background with a single bright acid-green or vermilion accent; (3) a broadsheet-style layout with hairline rules, zero border-radius…". It also introduces a two-pass process whose plan names color (4–6 named hex values), type (display face used with restraint, body face, utility face), layout (prose plus ASCII wireframes) and a "Signature: the single unique element this page will be remembered by". And: "Try to do a lot of this planning and iteration in your thinking, and only show ideas to the user when you have higher confidence it'll delight them." — [SKILL.md @2235be7](https://github.com/anthropics/skills/blob/2235be7c60b551f5de82ade908fd3816455afcda/skills/frontend-design/SKILL.md)
- **Current version (Sep 2026, ~1,500 words). Exact structure:**
  - Persona: "the design lead at a design studio known for giving every client a distinct visual identity… This client has already rejected proposals that felt cliché or templated."
  - *Ground your designs in the subject matter.* If the brief lacks a subject, propose one concrete subject, audience and primary job. "The subject's industry, subject matter, materials, and vernacular are where distinctive visual choices come from."
  - *Design principles.* The hero opens with "the most characteristic thing in the subject's world". "A big number with a small label, supporting stats, and a gradient accent is the default treatment." Type: one or two families, and if two, "clearly distinct". Use a type scale following *The Elements of Typographic Style*. Line length under 80 characters; serif body gets more line-height. Avoid: single-word accent in headlines, all-caps labels, unnecessary labels above content. "Visual structure is information": numbered markers (01/02/03) only for real sequences. Motion: "A single orchestrated moment… fade-and-slide-up entrances on each section and hover transitions on every card are the generic default and read as AI-generated." Motion that responds to user action is welcome.
  - *Calibration list (5 clusters):* (1) cream #F4F1EA + serif + terracotta #D97757 ("Anthropic's own Claude-interaction accent, so on a user's brief it reads as a tell"); (2) near-black + acid-green/vermilion; (3) broadsheet hairlines, zero radius; (4) "the SaaS-card kit: identical rounded cards, one border-radius on everything… the same soft grey shadow (rgba(0,0,0,.1))… gradient washes"; (5) "template chrome": tracked ALL-CAPS eyebrows, 'A · B · C' meta strings, 'WORD — fragment' labels, tinted near-black (#0B0B0B, #111) instead of black, monospace for small data labels, '→' appended to links. "Where it leaves an axis free, don't spend that freedom on one of these defaults." "The brief's own words always win."
  - *Two passes:* the plan is a compact token system (Color: 4–6 named hex; Type: faces and roles; Layout: one-sentence concepts plus ASCII wireframes plus alignment; Principles). Then "review that plan against the brief… (work through a similar prompt to see if you arrive somewhere similar)… revise that part, say what you changed and why." It also warns about CSS selector specificity conflicts (e.g. `.section` vs `.cta` padding).
  - *Restraint and self-critique:* "Spend your boldness in one place." Quality floor: responsive, visible focus, reduced motion, accessible, harmonious palette. "Critique your own work as you build, taking screenshots… a picture is worth 1000 tokens." Chanel's "remove one accessory". "Human creatives have memory and always try to do something new, so if you have a space to quickly jot down notes about what you've tried, it can help you in future passes."
  - *Writing:* name things in the user's terms ("A user manages notifications, not webhook config"); CTAs say what happens ("Save changes," not "Submit"); keep action names consistent through a flow ("Publish" → "Published"); errors don't apologise; empty states invite action; sentence case.
  - Source: [SKILL.md (main)](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- The skill is also distributed through the Claude Code plugin marketplace. The path `anthropics/claude-code/plugins/frontend-design/skills/frontend-design/SKILL.md` returned 404 on main, so the plugin's current location is unverified. — (raw fetch attempt, this session)

### Inferences
- The version history is itself evidence that **anti-pattern lists create second-order convergence**. The Dec 2025 "be bold, use serif/editorial" push produced a new house look (cream + serif + terracotta) that Anthropic had to name and ban 6–9 months later. Inceptor's skills should treat banned-defaults lists as **living, dated calibration data** (with a "last reviewed" date), not as a permanent rulebook.
- Inceptor's current stack defaults (Fraunces + Hanken Grotesk + JetBrains Mono, per CLAUDE.md) closely resemble cluster (1), serif display + mono data labels. If every generated project inherits them, the projects will look like siblings. The fonts should be chosen per project, not fixed in the template.
- Directly adoptable (Apache 2.0, with attribution plus a NOTICE that changes were made): the two-pass "plan → genericity check → build" loop, the calibration list, "spend boldness in one place", and the "keep notes of what you tried" memory. The notes idea maps neatly onto a repo-level ledger of past projects' directions (see Q8).

### Gaps
- No quantitative evaluation of the skill (win rates, human ratings) was found from Anthropic. Results are shown as before/after screenshots only.
- The current location of the plugin-marketplace copy in `anthropics/claude-code` was not verified (404 on the guessed path).

---

## 2. DESIGN.md conventions (Google Stitch spec, awesome-design-md, other consumers)

### Takeaway
DESIGN.md is now a real, open (Apache 2.0) spec from Google Labs. It pairs YAML tokens (front matter) with ten ordered `##` prose sections, and ships a CLI (`@google/design.md`) that lints (including WCAG contrast), diffs and exports to a Tailwind v4 `@theme` block or W3C DTCG. Collections of brand-extracted DESIGN.md files exist, but they come with brand and licence risk. shadcn's own agent skill, impeccable and ui-ux-pro-max all consume or produce DESIGN.md-like files. It is the de facto hand-off artifact between a "designer agent" and an "implementer agent".

### Cited Findings
- Google open-sourced the draft DESIGN.md spec from Stitch on **Apr 21, 2026** (Cassia Xu, Google Labs). The format lets Stitch "understand the reasoning behind your design system". Agents "can know exactly what a color is for" and can check choices against WCAG. Within Stitch it is used to export and import design rules between projects. — [Google blog](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/)
- Repo `google-labs-code/design.md`, licence **Apache 2.0**. Spec version field `version: "alpha"`. Two layers: "YAML Design tokens" (front matter or interleaved ```yaml blocks) and a "Markdown body". "The tokens are the normative values. The prose provides context for how to apply them." — [design.md README](https://github.com/google-labs-code/design.md); [spec.md](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md)
- Token schema: `name`, `description`, `omitted`, `colors`, `typography` (fontFamily, fontSize, fontWeight, lineHeight, letterSpacing, fontFeature, fontVariation), `rounded`, `spacing`, `motion` (duration, delay, timingFunction), `components` (backgroundColor, textColor, typography, rounded, padding, size, height, width; variants as separate entries such as `button-primary-hover`). Token references use `{colors.primary}`. Colours accept any CSS colour, including `oklch()`. — [design.md README](https://github.com/google-labs-code/design.md)
- **Section order** (optional, but must appear in this order): 1 Overview (alias "Brand & Style"), 2 Colors, 3 Typography, 4 Layout, 5 Elevation & Depth, 6 Shapes, 7 Motion & Micro-interaction, 8 Voice & Content Strategy, 9 Components, 10 Do's and Don'ts. The Components section may point at external files: `` `@components/button.html` ``. — [design.md README](https://github.com/google-labs-code/design.md)
- Consumer rules: preserve unknown sections; accept unknown token names; error on duplicate section headings or duplicate top-level YAML keys. — [design.md README](https://github.com/google-labs-code/design.md)
- CLI `npx @google/design.md`:
  - `lint`: JSON findings including contrast ratios; exit 1 on errors.
  - `diff`: token-level added/removed/modified; exit 1 on regression.
  - `export --format css-tailwind`: "Tailwind v4 `@theme { ... }` block". Other formats: `json-tailwind` (v3) and `dtcg`.
  - `spec [--rules]`: prints the spec "useful for injecting spec context into agent prompts".
  - Alias binary `designmd` for Windows.
  - Source: [design.md README](https://github.com/google-labs-code/design.md)
- Example in the spec: name "Heritage", Public Sans, a warm limestone neutral `#F7F5F2`, and tertiary "Boston Clay" `#B8422E` as "the sole driver for interaction". — [design.md README](https://github.com/google-labs-code/design.md)
- **VoltAgent/awesome-design-md.**
  - Repo licence MIT (© 2026 VoltAgent); "DESIGN.md count 134". Each entry has `DESIGN.md`, `preview.html` and `preview-dark.html`. The files follow "the Stitch DESIGN.md format with extended sections": Visual Theme & Atmosphere; Color Palette & Roles; Typography Rules; Component Stylings; Layout Principles; Depth & Elevation; Do's and Don'ts; Responsive Behavior; Agent Prompt Guide. Categories cover AI/LLM, dev tools, fintech, e-commerce, automotive and "Retro Web". — [awesome-design-md README](https://github.com/VoltAgent/awesome-design-md)
  - **Licence caveat:** individual files carry their own front matter, e.g. `version: "DESIGN.md Pro"`, `analyzedBy: getdesign.md`, `license: "getdesign.md License — https://getdesign.md/license"`, and the comment "Third-party analysis, not affiliated with Svelte. Keep the analyzedBy and license lines when copying". Many entries link out to getdesign.md rather than living in the repo. The Svelte sample is 26.7 KB with ~15 named colours and a full type scale. — [design-md/svelte/DESIGN.md](https://github.com/VoltAgent/awesome-design-md/blob/main/design-md/svelte/DESIGN.md)
- Vercel publishes its own brand guide at `vercel.com/design.md`. It is formatted as an agent skill (front matter `name: vercel-brand-guidelines`, `version: "2.3.0"`) for Vercel-authored artifacts: Geist typography, neutral palette. — [vercel.com/design.md](https://vercel.com/design.md)
- The **shadcn agent skill** has a "Design Systems from DESIGN.md" workflow:
  1. `init --preset … --template …`
  2. Read the front matter, Do's and Don'ts and Known Gaps.
  3. Map tokens onto shadcn variables in `tailwindCssFile`.
  4. Restyle via `cva` variants.
  5. Build a design-system page (contrast-checked colour roles, type specimens, state matrices) with `scripts/showcase-coverage.mjs`.
  6. Verify in a browser.
  - It includes a role-mapping table (canvas → `--background`, ink → `--foreground`, primary CTA → `--primary`, soft band → `--muted`, hairline → `--border`/`--input`, focus → `--ring`, illustration accents → `--chart-1…5`). Tokens without a slot go in `:root` plus `@theme inline`. "Keep hex values when the DESIGN.md gives hex. Don't convert them to OKLCH." — [shadcn skill SKILL.md](https://github.com/shadcn-ui/ui/blob/main/skills/shadcn/SKILL.md); [design-system.md](https://github.com/shadcn-ui/ui/blob/main/skills/shadcn/design-system.md)
- **impeccable** splits context into `PRODUCT.md` (who it's for, what it does, constraints; written by `/impeccable init`) and `DESIGN.md` (visual system; written by `/impeccable document`). — [impeccable README](https://github.com/pbakaus/impeccable)
- **ui-ux-pro-max** persists `design-system/<slug>/MASTER.md` plus `pages/<page>.md` overrides ("only deviations from Master"), with optional `tokens.json` (DTCG), `tokens.css` and `preview.html`. — [ui-ux-pro-max README](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
- Secondary commentary says DESIGN.md "dramatically improves consistency but doesn't guarantee brand fidelity", and that coding agents read it from the repo root like CLAUDE.md/AGENTS.md. — [Better Stack guide](https://betterstack.com/community/guides/ai/design-md-ai/) (secondary; not independently verified)

### Inferences
- DESIGN.md solves **consistency within** a project, not **diversity across** projects. Diversity has to come from how the DESIGN.md is *authored* (dedalo's direction round), not from the format.
- For Inceptor: dedalo's spec (`docs/design/`) could emit a spec-compliant `DESIGN.md` at the repo root. The validator (centinela) can then run `npx @google/design.md lint` (contrast and broken refs) and `export --format css-tailwind` to produce the Tailwind v4 `@theme` block. The shadcn role-mapping table gives the exact token-to-variable contract.
- The awesome-design-md / getdesign.md files describe real companies' trade dress under a separate "getdesign.md License". Using them as *style seeds* to copy is a brand/IP risk and a convergence risk (everyone copies Linear/Vercel). At most they are useful as format examples.
- impeccable's PRODUCT.md vs DESIGN.md split (product truth vs visual system) is a clean idea to paraphrase: the brief/subject lives separately from the look, so the look can be re-rolled without losing product facts.

### Gaps
- The full text of `docs/spec.md` (e.g. normative rules for `omitted`, the Known Gaps section the shadcn skill mentions) was not read; only the README condensation was.
- The getdesign.md licence terms were not read. Treat the files as all-rights-reserved until checked.
- No evidence found on whether DESIGN.md measurably improves output quality versus a prose spec.

---

## 3. nextlevelbuilder/ui-ux-pro-max-skill (and similar database-style skills)

### Takeaway
ui-ux-pro-max (MIT) is a "design intelligence" skill: CSV databases plus a stdlib-Python BM25 search script that outputs a full "design system" (pattern, style, colours, type, effects, anti-patterns, checklist) for a product type. Its data is broad and its accessibility/UX checklists are solid. But its product-type → palette/font mapping is deterministic and leans on exactly the fonts and colours Anthropic flags as defaults (Inter, Poppins, Open Sans, Space Grotesk; SaaS blue #2563EB, indigo #6366F1). Without added randomness it pushes projects in the same industry toward the same look.

### Cited Findings
- Licence MIT (© 2024 Next Level Builder). There is a paid "Premium" tier (brand identity, logo, CIP, image generation) that is not in the repo. — [LICENSE](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/LICENSE); [README](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
- Install options: Claude marketplace (`/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill`), `gh skill install …`, or npm `ui-ux-pro-max-cli` (`uipro init --ai claude`). Supports ~25 agents. Python 3 stdlib only, "no network calls". — [README](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
- Declared database (SKILL.md description): "80 searchable styles (51 active), 194 product palettes and reasoning profiles, 74 font pairings, 141 UX guidelines, 105 icons, 20 GSAP presets, 25 chart types, and 23 stacks". The catalog also records "1,934 approved Google Fonts" and a 1,512-icon Phosphor manifest. — [SKILL.md](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md); [README](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
- File layout: source of truth in `src/ui-ux-pro-max/` (`data/*.csv`, `scripts/*.py`, `templates/`). Fetched CSV line counts: styles 90, colors 195, typography 75, ux-guidelines 142, charts 26, products 195, landing 35. — [data dir](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/main/src/ui-ux-pro-max/data) (counts from raw fetch, this session)
- `styles.csv` columns: Style Category, Type, Keywords, Primary/Secondary Colors, Effects & Animation, Best For, Do Not Use For, Light/Dark Mode, Performance, Accessibility, Mobile-Friendly, Conversion-Focused, Framework Compatibility, Era/Origin, Complexity, **AI Prompt Keywords, CSS/Technical Keywords, Implementation Checklist, Design System Variables**, Style ID, Aliases, Status, rtl_level. Example styles: Minimalism & Swiss, Neumorphism, Glassmorphism, Brutalism, Claymorphism, Aurora UI, Retro-Futurism, Liquid Glass, Neubrutalism, Bento Box Grid, Y2K, Cyberpunk, Organic Biophilic, Memphis, Vaporwave, Kinetic Typography, Swiss Modernism 2.0, HUD/Sci-Fi FUI, Pixel Art, E-Ink/Paper, Gen Z Chaos/Maximalism, Anti-Polish/Raw. — [styles.csv](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/src/ui-ux-pro-max/data/styles.csv)
- `colors.csv` uses **shadcn-semantic columns**: Primary, On Primary, Secondary, On Secondary, Accent, On Accent, Background, Foreground, Card, Card Foreground, Muted, Muted Foreground, Border, Destructive, On Destructive, Ring, Notes. Rows: "SaaS (General) #2563EB … Trust blue + orange CTA"; "Micro SaaS #6366F1 … Indigo primary + emerald CTA". — [colors.csv](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/src/ui-ux-pro-max/data/colors.csv)
- `typography.csv` columns: Pairing Name, Category, Heading, Body, Mood keywords, Best For, Google Fonts URL, CSS Import, Tailwind Config, Notes. First rows: Playfair Display/Inter, Poppins/Open Sans, Space Grotesk/DM Sans, Cormorant Garamond/Libre Baskerville, Inter/Inter, Fredoka/Nunito, Bebas Neue/Source Sans 3, Lora/Raleway, JetBrains Mono/IBM Plex Sans. — [typography.csv](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/src/ui-ux-pro-max/data/typography.csv)
- Pipeline (`--design-system`): 5 parallel searches (product type across 194 categories, style, palette, landing pattern across 34, typography across 74), then a reasoning engine (BM25 ranking, industry anti-pattern filtering, JSON decision rules), then output of Pattern + Style + Colors + Typography + Effects + Anti-patterns + Pre-delivery checklist. Example anti-pattern: "AI purple/pink gradients" for banking. — [README](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
- Optional **design dials**: `--variance 1-10` (centred/minimal through bold/asymmetric), `--motion 1-10` (subtle through GSAP choreography; attaches a GSAP snippet), `--density 1-10` (spacing scales 24–96px / 16–64px / 8–32px). Outputs: `--tokens dtcg|css`, `--persist` (MASTER.md + pages/), `--preview` (preview.html). — [SKILL.md](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md)
- Rule priority table: 1 Accessibility (contrast 4.5:1, keyboard, aria-labels); 2 Touch (44×44px); 3 Performance (CLS < 0.1); 4 Style selection ("SVG icons (no emoji)"); 5 Layout; 6 Typography & Color ("Raw hex in components" is an anti-pattern); 7 Animation; 8 Forms; 9 Navigation; 10 Charts. — [SKILL.md](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md)
- Pre-delivery checklist: no emoji icons, cursor-pointer, 4.5:1 contrast, visible focus, prefers-reduced-motion, reflow without clipping, responsive at 375/768/1024/1440. — [README](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
- The README labels its own before/after example "Illustrative, community-contributed… not an official demo, benchmark, or runtime test." — [README](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)

### Inferences
- **Quality critique (my analysis of the data):**
  - The output is a deterministic function of the query. Two "beauty spa" projects get the same Soft-UI pink/sage/gold + Cormorant/Montserrat system. That is convergence *by industry*, which is what Inceptor wants to avoid.
  - Many pairings use the fonts Anthropic's guidance calls defaults.
  - Font imports go through Google Fonts URLs, which conflicts with Inceptor's self-hosted `@fontsource` policy.
- **Worth borrowing (MIT, with attribution):**
  - the *schema* of the style and palette CSVs (especially the shadcn-semantic palette columns and "Do Not Use For" / "AI Prompt Keywords" / "Implementation Checklist");
  - the dial concept (variance/motion/density);
  - the MASTER + per-page override pattern;
  - the pre-delivery checklist.
- Pair any catalog lookup with a **random or ledger-aware selection step** (taste-skill's "deal", impeccable's "concept-seed"; see Q4) instead of top-1 BM25.

### Gaps
- No independent evaluation of ui-ux-pro-max output quality was found. GitHub star counts were not retrieved because the API was blocked.

---

## 4. Other notable skills and rules for UI quality (impeccable, taste-skill, Vercel, Rauno, shadcn skill, v0)

### Takeaway
The strongest 2026 skills combine four layers: (a) a **forced divergence mechanism** (impeccable's `concept-seed` roll, taste-skill's "deal" scripts), (b) a **mode/context classification** (Persuade/Operate/Read/Experience; business kind), (c) a **craft floor plus deterministic slop detector** run as a hook or Stop gate, and (d) **rendered-page verification at several widths**. Vercel's and Rauno's interface guidelines supply the mechanical quality rules; the shadcn skill supplies component-composition rules.

### Cited Findings
**impeccable (pbakaus/impeccable). Apache 2.0; "Impeccable started from Anthropic's frontend-design skill"**
- Skill `version: 4.13.1`, `license: Apache 2.0`. It has 24 commands:
  - Steer: bolder, quieter, distill, colorize, typeset, layout, animate, delight, overdrive
  - Review: critique (scored UX heuristics), audit (a11y/perf/theming/responsive; P0–P3)
  - Finish: polish, harden, clarify, adapt, optimize, onboard
  - Iterate live: live (in-browser variant cycling for Vite/Next/SvelteKit/Astro/Nuxt), generate
  - Plan: shape, init (PRODUCT.md), document (DESIGN.md), extract
  - Source: [impeccable README](https://github.com/pbakaus/impeccable); [SKILL.md](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/SKILL.md)
- "A slop detector. 62 deterministic rules flag the tells… No LLM, no API key." It runs as a design hook on every UI file the agent edits (Claude Code, Cursor, Codex…), in CI (`npx impeccable detect src/`, `--sarif`, `--github`), against rendered URLs (contrast and tiny-text rules need a render), or as a Chrome extension. Brand-font waiver: `impeccable ignores add-value overused-font Inter --reason "Brand font"`. — [README](https://github.com/pbakaus/impeccable)
- Its "Why" list of tells: "Inter for everything. Purple-to-blue gradients. Cards nested in cards, gray text on colored backgrounds, a rounded-square icon tile above every heading." Its demo: "Same model (Fable 5.1), same brief…": without the skill you get "cream page, thin serif, italic accent, pill buttons". — [README](https://github.com/pbakaus/impeccable)
- **Modes:** Persuade (landing/marketing: "bold, distinct work"), Operate (app UI/dashboards: "ambition shows as precision and restraint"), Read (docs/articles), Experience (portfolios). "Choose the mode from the requested surface, not the product." — [SKILL.md](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/SKILL.md)
- **New visual world procedure** (`reference/new-work-world.md`):
  1. Name the product's unique mechanism, the audience's real scene and cultural home, and note "the page this category always ships and its predictable opposite; both are the rut".
  2. "List seven concrete visual systems, artifacts, places, or rituals the audience knows by heart", each with ground/main colours, type voices and one signature.
  3. Turn these into complete directions.
  4. Run `impeccable concept-seed --scope direction --mode <mode>`: "the roll is what keeps every run from converging on the category default". Writing artifact code before the roll is "a contract violation".
  5. Present one committed direction plus challengers, and always one quiet "category standard, played straight" exit that the agent must never recommend.
  - Source: [new-work-world.md](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/reference/new-work-world.md)
- **Craft floor** (`reference/craft-floor.md`):
  - Verify: contrast ≥4.5:1 (secondary text on coloured surfaces "tint… never gray"); shadows need offset and blur; "more space above a heading than below it"; body measure 65–75ch, display max 6rem, tracking floor -0.04em; one authored motion moment with exponential ease-out; all states; **"Browser surfaces"**: theme text selection, caret, scrollbars, focus rings, underline offset and tabular numerals ("the cheapest signal that a page was built rather than assembled").
  - Refuse: same-size icon+heading+text cards as page structure ("nested cards are always wrong"); the hero-metric template; eyebrow/kicker above headings ("a ban, not a default: no brief earns it back"); 01/02/03 numbering unless meaningful; gradient text; decorative glass/blur; one-sided accent bars on rounded boxes; hard offset shadows outside real neobrutalism; sparklines/rings as filler; "Monospace as a costume for 'technical'"; system display faces; emoji/unicode as icons; geometric masks faking organic cut-outs; "Light or dark picked by category. Pick it from the use scene."
  - Source: [craft-floor.md](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/reference/craft-floor.md)
- NOTICE: iOS/Android references are distilled from ehmo/platform-design-skills (MIT). — [NOTICE.md](https://github.com/pbakaus/impeccable/blob/main/NOTICE.md)

**taste-skill (Leonxlnx/taste-skill). MIT (© 2026 Leonxlnx); `tasteskill 2.5.1`**
- Every build first classifies the business (`software`, `gaming`, `tech`, `product`, `service`, `place`). Then:
  1. **Deal tokens and layout:** `scripts/start.mjs` "deals a palette made for the trade and a Google Fonts pairing for the page kind (`library/palettes.json`, `library/type.json`)". `assets/layout/deal.mjs` deals one of 11 hero layouts: split, centred, product, photo, place, collage, editorial, word, film, statement, triptych.
  2. Start from one system (`starter.html`, `system.css`): one section per screen at 1440×900, equal left/right edges.
  3. Real product UI fragments and real (credited, open-archive) photographs.
  4. Shader/WebGL effects only for tech/gaming/software, with a four-context cap and static fallbacks.
  5. `consistency.mjs` renders in headless Chrome at 1440/1024/820/768/390 and reports PASS/WARN/FAIL. `gate.mjs` is also a Stop hook that "holds the finish until no fixable FAIL is left".
  - Source: [taste-skill README](https://github.com/Leonxlnx/taste-skill)
- Older variants (`high-end-visual-design`, `minimalist-ui`, `industrial-brutalist-ui`, `stitch-design-taste`, …) moved to `Leonxlnx/taste-skill-classics`. — [taste-skill README](https://github.com/Leonxlnx/taste-skill)

**Vercel Web Interface Guidelines (vercel-labs/web-interface-guidelines). MIT (© 2025 Vercel Labs)**
- Sections: Interactions, Animations, Layout, Content, Forms, Performance, Design, plus Vercel-specific Copywriting. Representative rules:
  - visible focus via `:focus-visible`; hit target ≥24px (44px mobile); input font ≥16px on mobile; never disable zoom or paste;
  - loading spinners: show-delay ~150–300ms and minimum ~300–500ms; URL as state; deep-link everything;
  - honour prefers-reduced-motion; animate compositor properties only; "Never `transition: all`";
  - optical alignment ±1px; all states designed; curly quotes; ellipsis character; tabular numbers; `scroll-margin-top`;
  - Design section: "Layered shadows" (ambient + direct), semi-transparent borders, "Nested radii. Child radius ≤ parent radius & concentric", "Hue consistency" (tint borders/shadows toward the background hue), APCA over WCAG2, interactions increase contrast, `theme-color` meta, `color-scheme: dark`.
  - Source: [README](https://github.com/vercel-labs/web-interface-guidelines)
- Agent integration: `npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines`, a review skill (v1.1.0) that reads a pinned `references/command.md` (pinned by commit SHA and SHA-256) and outputs terse `file:line` findings. There is also a downloadable AGENTS.md. — [web-design-guidelines SKILL.md](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md); [README](https://github.com/vercel-labs/web-interface-guidelines)

**Rauno Freiberg's interface guidelines (raunofreiberg/interfaces)**
- Sections: Interactivity, Typography, Motion, Touch, Optimizations, Accessibility, Design. Examples:
  - "Font weight should not change on hover or selected state"; `clamp()` for fluid headings; tabular-nums;
  - "Switching themes should not trigger transitions"; "Animation duration should not be more than 200ms for interactions";
  - hover only under `@media (hover: hover)`; decorative glows with `pointer-events: none`;
  - focus rings via box-shadow to respect radius; "Gradient text should unset the gradient on `::selection`"; prediction cones for nested menus.
  - Source: [interfaces README](https://github.com/raunofreiberg/interfaces)
- **No LICENSE file found** (raw `LICENSE` returned 404). Treat as all-rights-reserved: paraphrase ideas, don't copy text. — (raw fetch, this session)

**shadcn official agent skill (shadcn-ui/ui `skills/shadcn`). MIT (© 2023 shadcn)**
- Install: `pnpm dlx skills add shadcn/ui`. On each interaction it runs `shadcn info --json` (framework, Tailwind version, aliases, base library, icon library, installed components). — [shadcn Skills docs](https://ui.shadcn.com/docs/skills)
- Critical rules:
  - "Use semantic colors. `bg-primary`, `text-muted-foreground` — never raw values like `bg-blue-500`"; "`className` for layout, not styling. Never override component colors or typography"; "No manual `dark:` color overrides";
  - forms use `FieldGroup` + `Field`; items always inside their Group; Dialog/Sheet/Drawer always need a Title; `Avatar` needs `AvatarFallback`;
  - "Never assume `lucide-react`" (read `iconLibrary`); "Never decode preset codes or build preset URLs manually"; never `--overwrite` without approval.
  - Source: [SKILL.md](https://github.com/shadcn-ui/ui/blob/main/skills/shadcn/SKILL.md)

**v0 system prompt (unverified, leaked mirrors only)**
- Reported rules: 1 primary brand colour, 2–3 neutrals, 1–2 accents, "maximum 5 total colors"; "maximum 2 font families"; no gradients unless requested; avoid prominent purple/violet; another snapshot says avoid indigo/blue unless specified. — reported via search results for a [Mintlify mirror](https://www.mintlify.com/x1xhlol/system-prompts-and-models-of-ai-tools/commercial/v0) (now HTTP 410) and a [GitHub gist](https://gist.github.com/jasonkneen/22289f24ce343b1a33e1b163f834ea6d). **Unverified; not an official Vercel source.**

### Inferences
- The **key new idea since 2025 is mechanised randomness**. Both leading third-party skills stopped trusting the model to "be different" and instead *deal or roll* palette, type and layout from curated, quality-checked libraries before any code is written. For Inceptor this maps to a seeded `deal` script in dedalo's skill (e.g. seeded by project name), choosing from curated palette/type/layout archetype libraries, plus a **ledger of past Inceptor projects' choices** so the same combination isn't dealt twice.
- impeccable's "list seven artefacts from the audience's world" step is a strong, paraphrasable procedure for dedalo's 3–6 sketches: directions come from the *subject's cultural world*, not from a style catalog.
- Deterministic detectors (impeccable's 62 rules, taste-skill's gate) fit Inceptor's centinela well. A small Inceptor-owned lint (eyebrow labels, `transition: all`, raw palette classes like `bg-blue-500`, gradient text, default font stacks, emoji icons, identical card grids) could run in `npm run check` without LLM cost. impeccable is Apache 2.0, so its rule *ideas* can be adopted with attribution.
- Vercel's guidelines (MIT) are copyable with attribution and are a good base for a "craft floor" reference file. Rauno's must be paraphrased.

### Gaps
- impeccable's full list of 62 detector rule IDs (`npx impeccable detect --list-rules`) was not retrieved.
- taste-skill's `library/palettes.json` / `type.json` contents and sizes were not inspected.
- No primary, current v0 system prompt is available (Vercel does not publish it).

---

## 5. Theme / design-system tooling for shadcn + Tailwind v4 (per-project theme generation)

### Takeaway
Since Dec 2025, shadcn has had a first-class "design system generator". `npx shadcn create` / `init --preset <code>` chooses a **style** that rewrites component geometry (vega, nova, maia, lyra, mira, luma, rhea, sera), plus base colour, theme, fonts, icon library, radius and base library (Base UI is the default since Jul 2026). `shadcn apply <preset> [--only theme,font]` re-themes an existing project, and `init --template astro` exists. Combined with registry `registry:theme`/`registry:style`/`registry:base`/`registry:font` items and tweakcn's Apache-2.0 preset corpus, a template can generate a distinct theme per project mechanically.

### Cited Findings
- Changelog timeline:
  - 2025: Tailwind v4 (Feb), MCP (Apr), CLI 3.0 + MCP Server (Aug), Universal Registry Items (Jul), Registry Index (Sep), **`npx shadcn create` (Dec)**.
  - 2026: Base UI docs (Jan), Blocks for Radix and Base UI (Feb), **shadcn/cli v4 and Luma (Mar)**, **shadcn apply, Sera, Partial Preset Apply, shadcn preset (Apr)**, Rhea and shadcn eject (May), GitHub Registries (Jun), **Base UI as the Default, React Aria, shadcn/typeset (Jul)**, Private GitHub Registries (Aug), **`cn` package (Sep)**, Trace/Code Block/AI Elements (Oct).
  - Source: [shadcn changelog](https://ui.shadcn.com/docs/changelog)
- `npx shadcn create` (Dec 2025): "Customize everything". The config "also rewrites component code to match your choices, including fonts, spacing, structure, and libraries". It launched with five styles: **Vega** (classic), **Nova** (reduced padding), **Maia** (soft, rounded, generous spacing), **Lyra** (boxy, sharp, pairs with mono), **Mira** (compact, dense). Component library: Radix or Base UI. — [shadcn create changelog](https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create)
- Later styles, from the shadcn skill's style picker:
  - **luma**: "Rounded geometry, soft elevation, breathable layouts… Pill buttons, soft layered shadows, glassy or macOS-like surfaces"
  - **rhea**: "Luma, but more compact"
  - **sera**: "Editorial and typographic. Serif display type, editorial pacing, magazine-like hierarchy"
  - Picker heuristics: nova for "32–36px controls, 6–8px radius, hairlines over shadows"; maia for "40px+ controls, 12px+ card radius"; lyra for "0–4px radius, hard edges, mono or technical type"; mira for "dense data UIs, 28–32px controls".
  - "The style decides geometry the CSS variables can't reach: control padding, density, how rounded and how raised the components are."
  - Source: [shadcn skill design-system.md](https://github.com/shadcn-ui/ui/blob/main/skills/shadcn/design-system.md)
- CLI:
  - `init`: `-t/--template` (next, vite, start, react-router, laravel, **astro**), `-b/--base` (base, radix, aria), `-p/--preset [name]`, `--rtl`, `--pointer`, `--css-variables`. `create` is an alias for `init`.
  - `apply [preset] --only theme,font` changes only those parts "without reinstalling UI components".
  - `preset decode|resolve|url|open <code>` (example code `a2r6bw`).
  - `migrate icons` (lucide, tabler, hugeicons, phosphor, remixicon); `migrate base-color` (neutral, zinc, stone, mauve, olive, mist, taupe); `eject` inlines `shadcn/tailwind.css`.
  - Source: [shadcn CLI docs](https://ui.shadcn.com/docs/cli)
- Preset examples in the skill: `init --name my-app --preset base-nova`, `--base base --preset maia`, `--base ui-sdk` (a further base). "The CLI automatically preserves the current base (`base`, `radix`, `aria` or `ui-sdk`)". — [shadcn SKILL.md](https://github.com/shadcn-ui/ui/blob/main/skills/shadcn/SKILL.md)
- Vue, Svelte and Solid CLIs reportedly don't read presets yet. Luma in shadcn-svelte is described as "inspired by macOS Tahoe, minus the glass". — [search summary of shadcn changelog/shadcn-svelte](https://ui.shadcn.com/docs/changelog/2026-04-sera) (secondary summary; partially verified)
- Registry item types: `registry:base` ("entire design systems"), `registry:style` ("such as new-york"), `registry:theme`, `registry:font` ("requires a `font` object"), `registry:block`, `registry:component`, `registry:ui`, `registry:lib`, `registry:hook`, `registry:page`, `registry:file`, `registry:item`. `cssVars` has `theme`/`light`/`dark` keys; `css` adds at-rules (`@layer base`, `@utility`, `@keyframes`); the `tailwind` key is deprecated in favour of `cssVars.theme` for v4. — [registry-item.json docs](https://ui.shadcn.com/docs/registry/registry-item-json)
- **tweakcn** (jnsahaj/tweakcn), licence **Apache 2.0**. "Websites made with shadcn/ui famously look the same. tweakcn is a tool that helps you customize shadcn/ui components visually". `utils/theme-presets.ts` (~3,600 lines) holds ~42 named presets (e.g. modern-minimal, violet-bloom, mocha-mousse, doom-64, catppuccin, kodama-grove, neo-brutalism, solar-dusk, claymorphism, cyberpunk, vintage-paper, retro-arcade, sage-garden, claude, vercel, supabase…). Each preset is a full light+dark shadcn token set: background…ring, chart-1..5, sidebar-*, radius, `font-sans`/`font-serif`/`font-mono`, `shadow-color`, `shadow-opacity`, `shadow-blur`, `shadow-spread`, `shadow-offset-x/y`. — [tweakcn README](https://github.com/jnsahaj/tweakcn); [LICENSE](https://github.com/jnsahaj/tweakcn/blob/main/LICENSE); [theme-presets.ts](https://github.com/jnsahaj/tweakcn/blob/main/utils/theme-presets.ts)
- Other MIT theme tools: tweakcn-theme-picker (Tailwind v4 themes as a registry), themux, and shadcn Theme Editor (sebas-dv). Fonttrio (May 2026) pairs fonts for shadcn. — [search results](https://github.com/BankkRoll/tweakcn-theme-picker); [themux](https://github.com/jsdev-robin/themux); [InfoQ Fonttrio](https://www.infoq.com/news/2026/05/fonttrio-shadcn-fonts) (not opened)

### Inferences
- A per-project theme in Inceptor can be a pipeline:
  1. dedalo picks a direction.
  2. The skill writes a DESIGN.md.
  3. A script maps it to `src/styles/global.css` tokens (or `npx @google/design.md export --format css-tailwind`).
  4. An optional shadcn **style** choice changes component geometry, so two projects don't share control heights, radii and density.
  - Wiring `shadcn apply --preset` into Inceptor is possible since `--template astro` exists. But presets are opaque codes and apply reinstalls components, so for an already-owned `src/components/ui/` a token- and variant-level rewrite (cva edits) is safer.
- Colour alone does not differentiate. tweakcn's schema shows the useful levers are **radius, shadow model (offset/blur/opacity/colour), three font roles and chart palette**. A per-project generator should vary all of them plus component geometry (style).
- tweakcn presets (Apache 2.0) could seed a curated palette library with attribution. But they are themselves popular, so recurring ones ("claude", "vercel") should be excluded as brand mimics.
- Inceptor currently ships its own `cn()` and pinned clsx/tailwind-merge. shadcn's Sep 2026 `cn` package migration (`shadcn migrate cn`) is relevant to template maintenance, not to diversity.

### Gaps
- The preset code format is undocumented (opaque, e.g. `a2r6bw`). Exactly which axes a preset encodes (style, base colour, theme, fonts, radius, icons, menu accent) could not be confirmed from primary docs.
- Whether `shadcn apply` / `init --preset` work cleanly on an Astro + React-islands project that already owns its `ui/` components was not tested.
- tweakcn's registry export endpoint (`tweakcn.com/r/themes/<id>.json`) could not be verified (connection reset).

---

## 6. Figma MCP, Figma Make, Claude Design and other design-to-code bridges

### Takeaway
Figma's MCP server (remote at `https://mcp.figma.com/mcp`) now reads *and writes*. It exposes design context, variables, Code Connect maps, screenshots and a `create_design_system_rules` prompt, and can push live UI or HTML into Figma (`generate_figma_design`, `html_to_figma`). Anthropic's Claude Design (Apr 2026) builds a team design system from a codebase. Without a human designer, their main value to Inceptor is as a **review surface** (send generated directions to a canvas for a human to compare), not as a source of taste.

### Cited Findings
- Remote server (recommended, broadest features) vs desktop server (needs a Dev or Full seat on paid plans). Features:
  - write to canvas (frames, components, variables, auto layout);
  - "Code to canvas" (live UI from localhost/staging into editable layers);
  - generate code from frames; extract variables/components/layout;
  - read comments (including from Make files); "Figma Specs (open beta)".
  - Figma's own agent skills are recommended for write tools.
  - Source: [Figma MCP docs](https://developers.figma.com/docs/figma-mcp-server/)
- Read tools: `get_design_context` (design context and code for a selection), `get_metadata` (lightweight XML outline), `get_screenshot`, `get_variable_defs` (variables and styles), `get_code_connect_map`, `search_design_system` (remote), `get_motion_context`, `get_figjam`, `get_libraries`, `download_assets`, `get_comments`, `get_shader`/`list_shaders`. — [Figma MCP tools](https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/)
- Write tools: `use_figma`, `generate_figma_design` ("Sends a live web UI to Figma as design layers"), `html_to_figma`, `generate_image`/`generate_vector_illustration` (AI credits), `send_code_to_figma` (imports a local project as a Make file or code layer), `add_code_connect_map`, `create_shader`. — [Figma MCP tools](https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/)
- Prompt `create_design_system_rules` "generates a rules file for turning designs into code that fits your codebase". Tips: include a frame link (remote); for big designs, call `get_metadata` first and then `get_design_context` on parts; set `clientFrameworks` to your Code Connect label. — [Figma MCP tools](https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/)
- Figma Make: code resources from Make files can be handed to agents as context ("prototype to production"). — [Figma MCP docs](https://developers.figma.com/docs/figma-mcp-server/)
- **Claude Design by Anthropic Labs** (launched Apr 2026, research preview for Pro/Max/Team/Enterprise, running on Claude Opus 4.7). It creates prototypes, decks and one-pagers conversationally. Onboarding "builds a team design system by reading a codebase and design files", which later projects use automatically. Exports are PDF, PPTX, standalone HTML, or Canva. — [Anthropic announcement](https://www.anthropic.com/news/claude-design-anthropic-labs); [The New Stack](https://thenewstack.io/anthropic-claude-design-launch/); [Fast Company](https://www.fastcompany.com/91528198/anthropic-claude-design-ai-design-tool) (details via search summaries; announcement page not opened directly)
- Google Stitch generates UI with Gemini and uses DESIGN.md to carry design rules between projects (see Q2). — [Google blog](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/)

### Inferences
- With no designer in the loop, Figma MCP's read side adds little; the source of truth would be the agent's own DESIGN.md. Its *write* side (`generate_figma_design` from localhost, `html_to_figma`) could let dedalo place 3–6 rendered direction sketches side by side on a canvas for a human to pick. That is optional, needs a Figma seat, and is not required for diversity.
- `create_design_system_rules` is conceptually what Inceptor's DESIGN.md + skills already do. No need to depend on it.
- Claude Design appears to be a separate product surface; there's no evidence it can be driven from Claude Code sub-agents. It's only relevant as a manual path for users who want a richer visual exploration before handing off.

### Gaps
- The Claude Design hand-off format to Claude Code (if any) was not verified. The announcement was read only through secondary summaries.
- Figma Make's 2026 capabilities beyond "code resources as context" were not researched in depth.
- The Code Connect licensing and pricing implications for a template repo were not checked.

---

## 7. Screenshot/vision feedback loops in agentic coding

### Takeaway
Anthropic's current Claude Code guidance treats "a browser screenshot next to the mockup" as a first-class pass/fail check. It recommends enforcing checks with Stop hooks and asking for evidence (screenshots), and adds a `/verify` command. The leading design skills all render the page in a real browser at several widths (impeccable `shot`, taste-skill `consistency.mjs` at 1440→390) before declaring done. Chrome DevTools MCP (Google, Apache-2.0, Sep 2025) and Playwright MCP (accessibility snapshots, optional vision caps) are the standard tools.

### Cited Findings
- Claude Code best practices:
  - "If you already have the thing Claude needs, hand it over… An image: paste the screenshot of the design or the error into the prompt."
  - "`be ambitious`… build the settings page from the mockup. be ambitious: empty and error states, the save flow wired up, keyboard navigation, not just the layout".
  - The check list includes "A browser screenshot next to the mockup".
  - "ask Claude for *evidence*: the command it ran and its output, or the screenshot."
  - A Stop hook "sends Claude back to work if the script exits with code 2".
  - `/verify` "has Claude build and run the app and look at the result. That catches the kind of problem that tests and typechecks miss."
  - Source: [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
- The frontend-design skill: "Critique your own work as you build, taking screenshots to review if your environment supports it — a picture is worth 1000 tokens." — [SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- impeccable: "Verify by looking at the rendered result at the sizes it ships at (web: `…/scripts/impeccable shot <page>`), and batch the checks: fix what one look shows before looking again." Rendered-only rules (contrast, tiny text) need `npx impeccable detect http://localhost:5173`. — [impeccable SKILL.md](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/SKILL.md); [README](https://github.com/pbakaus/impeccable)
- taste-skill's `consistency.mjs` renders in headless Chrome over HTTP at 1440/1024/820/768/390. It catches "empty visuals, broken shaders, contrast drops, misaligned columns, section-height drift, placeholder text". `gate.mjs` is a Stop hook capped at three rounds; `shoot.mjs` takes full-page and per-section screenshots. — [taste-skill README](https://github.com/Leonxlnx/taste-skill)
- shadcn skill's DESIGN.md flow, step 6: "Verify in a browser: typecheck, no console errors, loads at the top, no horizontal overflow, dark mode." — [shadcn SKILL.md](https://github.com/shadcn-ui/ui/blob/main/skills/shadcn/SKILL.md)
- Chrome DevTools MCP: Google-maintained, Apache-2.0, public preview announced Sep 23, 2025. It does screenshots (`take_screenshot`), network analysis and performance traces. It may send trace URLs to the CrUX API (disable with `--no-performance-crux`) and collects usage stats. — [chrome-devtools-mcp README](https://github.com/ChromeDevTools/chrome-devtools-mcp); [Chrome blog](https://developer.chrome.com/blog/chrome-devtools-mcp)
- Playwright MCP: "interact with web pages through structured accessibility snapshots… No vision models needed". Optional `--caps vision` for coordinate interactions; `--snapshot-boxes` adds bounding boxes; screenshots go to `--output-dir`. — [playwright-mcp README](https://github.com/microsoft/playwright-mcp)
- Practitioner note: many people don't use DevTools MCP for everything, since Claude handles most UI from code. It's most useful "for visual bugs where the rendered result matters". — [DEV Community guide](https://dev.to/hassantayyab/stop-wasting-tokens-on-ui-bugs-how-chrome-devtools-mcp-changed-my-debugging-workflow-3ma9) (practitioner, secondary)

### Inferences
- For Inceptor the cheapest robust loop:
  - Use the existing Playwright dependency (if present) or a small `scripts/shoot.mjs` to capture each page at ~390/768/1440 widths in light and dark.
  - The validator sub-agent (centinela) reviews the PNGs against the approved DESIGN.md and the calibration list.
  - A deterministic lint plus contrast check gates the merge.
  - dedalo should also *render* its 3–6 sketches (HTML in `docs/design/sketches/`) to PNGs so the human picks from images, not prose.
- Screenshot critique is about *quality*, not *diversity*. A self-critique loop will happily polish a generic design. Diversity still has to be enforced upstream (deal/roll plus ledger).

### Gaps
- No controlled evidence was found that screenshot self-critique improves *aesthetic* ratings, as opposed to catching bugs. Support is practitioner and vendor guidance.
- Whether this repo already has Playwright installed was not checked (outside this research scope).

---

## 8. Evidence and credible commentary on what actually improves output quality

### Takeaway
Hard evidence is thin but points one way. Unassisted vibe-coding tools homogenise output: 88% of 73 Lovable-built sites fell into six visual clusters, and builders don't notice. Anthropic's own guidance and the leading skills converge on what helps: subject grounding, explicit naming of current defaults, a written token plan checked for genericity before coding, mechanised divergence (dealt or rolled directions), one "signature" element, a deterministic slop detector, and rendered verification. Ban-lists alone shift the convergence point instead of removing it.

### Cited Findings
- "One Tool, One Taste? How Vibe Coding Trades Collective Diversity for Individual Creativity" (Boussioux, Zhao, Cho; arXiv 2609.38183, Aug 5, 2026):
  - 73 promotional websites built with Lovable by graduate students for real businesses, under an assignment that *rewarded original design*.
  - DINOv3 embeddings of homepages; "A representative UMAP–HDBSCAN specification assigns 88% of sites to six interpretable clusters".
  - "recurring generate-and-check behavior and infrequent explicit evaluation of originality".
  - No association between measured atypicality and perceived control, satisfaction or quality ("authored ignorance").
  - Source: [arXiv 2609.38183](https://arxiv.org/abs/2609.38183)
- "Interrogating Design Homogenization in Web Vibe Coding" (Shin, Gao, Pang, Lee, Reinecke, Tseng; arXiv 2603.13036, Mar 13, 2026, CC BY 4.0): a lifecycle and sociotechnical risk analysis. "Frictionless generation contributes to homogenization." It proposes "productive friction". It is an analysis/position paper, not an intervention study. — [arXiv 2603.13036](https://arxiv.org/abs/2603.13036)
- A "Design Theater" benchmark (AIES) reportedly measures homogenization across generative UI tools and finds convergence in appearance and layout for the same prompt. — [AIES paper link](https://ojs.aaai.org/index.php/AIES/article/download/43227/50787/47333) (**unverified**; blocked by bot protection, known only from a search snippet)
- Anthropic's cookbook claims its three strategies (dimension-specific guidance, references to inspirations, calling out defaults) "consistently produce better results". Evidence is before/after screenshots. — [Cookbook](https://github.com/anthropics/claude-cookbooks/blob/main/coding/prompting_for_frontend_aesthetics.ipynb)
- Second-order convergence in Anthropic's own skill: by Jun 2026 it had to name "a warm cream background (near #F4F1EA) with a high-contrast serif display and a terracotta accent" as a cluster. In Sep 2026 it added the SaaS-card kit and template chrome. — [SKILL.md @2235be7](https://github.com/anthropics/skills/blob/2235be7c60b551f5de82ade908fd3816455afcda/skills/frontend-design/SKILL.md); [SKILL.md main](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- impeccable's README shows the same convergence with a frontier model: without the skill, "the tasteful default: cream page, thin serif, italic accent, pill buttons". With the skill, "the page is built around one picture". — [impeccable README](https://github.com/pbakaus/impeccable) (vendor demo, n=1)
- impeccable makes the randomised roll mandatory ("the roll is what keeps every run from converging on the category default"). taste-skill deals palettes, type and hero layouts from libraries. Both are 2026 design decisions by practitioners who iterated on many runs, not controlled studies. — [new-work-world.md](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/reference/new-work-world.md); [taste-skill README](https://github.com/Leonxlnx/taste-skill)
- Anthropic's frontend-design notes that agents lack the memory human designers use to avoid repeating themselves, and suggests jotting down "what you've tried". — [SKILL.md main](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- Commentary on causes: Tailwind UI's indigo-500 default spreading through code; AI-built sites feeding later training data. — [DEV: blame Tailwind's indigo-500](https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p); [Creative Bloq](https://www.creativebloq.com/ai/everything-looks-the-same-now-what) (opinion pieces)
- Claude Code docs: telling Claude to "be ambitious" helps because "Claude tends to read a request conservatively and build the smallest thing that satisfies it." — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)

### Inferences
- **What seems to work** (converging practitioner and vendor evidence, not RCTs):
  1. Ground in the subject's world (materials, vernacular, cultural artefacts).
  2. Write a token plan before code and run a "would I produce this for any similar prompt?" check.
  3. Generate several directions *from different sources*, with randomness the model can't override.
  4. Remember across projects (a ledger) to avoid self-repetition.
  5. One signature element plus a disciplined craft floor.
  6. Deterministic lint plus rendered multi-width verification.
  7. A human picks from rendered options. The "authored ignorance" finding suggests users won't notice sameness unless shown it, so dedalo could show a similarity check against past Inceptor projects.
- **What doesn't suffice on its own:**
  - Static "avoid Inter/purple" ban-lists (they shift the cluster).
  - "Be creative" exhortations.
  - Deterministic catalog lookups keyed on industry (same input, same output).
  - Copying famous brands' DESIGN.md (converges on a few admired sites and raises IP issues).
- **Licence map for adoption:**
  - Copy with attribution: Anthropic frontend-design (Apache 2.0, keep NOTICE and state changes); claude-cookbooks prompt (MIT); impeccable (Apache 2.0); Google design.md spec and CLI (Apache 2.0); tweakcn presets (Apache 2.0); ui-ux-pro-max data (MIT); taste-skill (MIT); Vercel web-interface-guidelines (MIT); shadcn skill (MIT).
  - Paraphrase only: Rauno's interfaces (no licence found); getdesign.md / awesome-design-md individual files (own licence); v0 prompt (leaked, unlicensed).

### Gaps
- No controlled study was found that tests specific interventions (multiple directions, references, critique loops) against diversity or quality metrics for coding agents. The Boussioux et al. paper measures the problem, not fixes.
- The "Design Theater" AIES benchmark could not be read.
- No public benchmark (e.g. a "design arena") results for Claude-with-skills vs without were found in this session.
