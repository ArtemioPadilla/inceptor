# Web visual style directions and open-licence type pairings for Inceptor's designer agent (dedalo)

Research date: 2026-12-04. Scope: a catalogue of style directions plus font pairings that a design agent can pick from on purpose, so that projects generated with Inceptor end up looking different from one another. Inceptor today has three starting looks: editorial (Fraunces, one column, rules), bold (Bricolage Grotesque, colour blocks) and product (one sans, centred hero). dedalo is told to sketch 3–6 directions, each on "an axis you can name", and not to copy any product's distinctive design (`.claude/agents/dedalo.md`, lines 48–51 and 89–90).

Source tags used below:
- `(src)` means the claim is backed by the linked source, which I fetched or saw in search results during this session.
- `(bg)` means the claim comes from background knowledge and was **not verified in this session**. This applies mostly to some historical roots and some live-site examples. Treat these as pointers and check them before relying on them.

---

## Q1. Which named directions are distinct enough to matter in 2025–2026 (merge/drop), and what defines each?

### Takeaway
About 22 directions are distinct enough to count as separate choices. Several of the candidates are better treated as variants or failure modes inside another direction than as directions of their own:
- Neumorphism is mainly an accessibility failure mode inside "Tactile / soft-3D".
- Bento is a layout pattern inside "Product clarity".
- Anti-design is the extreme setting of "Maximalist collage".
- Scandinavian folds into "Quiet minimal".
- "Dark editorial" is a combination (Editorial with a dark palette), not a direction.

Each direction should be written down as a bundle of tokens (type, scale ratio, colour strategy, radius, borders, shadows, density, grid, imagery, motion, texture). That way an agent can check whether two sketches really differ.

### Cited Findings
- **Swiss / International Typographic Style roots.** It emerged in the 1930s–1950s, mainly in Switzerland, and built on Constructivism, De Stijl and the Bauhaus. The key schools were Basel and Zürich. Key designers: Ernst Keller, Théo Ballmer, Max Bill, Josef Müller-Brockmann. Its traits are grid-based asymmetric layout, sans-serifs (Akzidenz-Grotesk, Helvetica, Univers), flush-left/ragged-right setting, objective photography over illustration, and type as the primary element. American corporations and institutions adopted it from the 1960s — [Wikipedia: International Typographic Style](https://en.wikipedia.org/wiki/International_Typographic_Style)
- **Brutalism vs antidesign (NN/g, Kate Moran, 2017).**
  - Brutalism is "a style that intentionally attempts to look raw, haphazard, or unadorned". Its roots are 1950s brutalist architecture and early-1990s sites such as Craigslist and the Drudge Report. Its traits are monospace type, blue links and minimal styling.
  - Antidesign means harsh colours, disorienting patterns, odd cursors and distracting animation, and "Antidesign sites often feature a complete lack of visual hierarchy".
  - On antidesign, NN/g says it "will backfire" unless the audience is designers or artists, or the product is entertainment. On brutalism, its advice is "keep it limited to visual design".
  - Examples NN/g cites: Craigslist, Drudge Report, Adult Swim. — [NN/g: Brutalism & Antidesign](https://www.nngroup.com/articles/brutalism-antidesign/)
- **Neobrutalism (NN/g, Hayat Sheikh, 11 Apr 2025).**
  - It evolved from brutalism plus nostalgic 90s graphic design, and is "more colorful and orderly" than true brutalism.
  - Traits: thick borders, angular forms, hard single-colour offset shadows (e.g. black, 4px), bold primaries and high contrast, quirky expressive display type, and retro skeuomorphic touches (Windows 98 buttons, pixel art, monospace).
  - Advice: "Restrict your palette to 2–3 bold, high-contrast colors", pair bold headlines with neutral body fonts, and show interactive states with underlines or colour shifts. It warns that yellow/cyan pairings may fail contrast.
  - Examples NN/g cites: Figma's brand refresh, Gumroad, Tony's Chocolonely e-commerce. — [NN/g: Neobrutalism](https://www.nngroup.com/articles/neobrutalism/)
- **Glassmorphism (NN/g, Megan Brown, 7 Jun 2024).**
  - Translucency comes from "opacity and background blur". The style has been popular since 2020, and design systems treat it as a "material" (e.g. Microsoft Acrylic).
  - Risk: "text readability problems, with text either being too light or too dark or backgrounds being too busy".
  - Advice: "More background blur is better", use simple or single-colour backgrounds when you control them, and use glass "sparingly". — [NN/g: Glassmorphism](https://www.nngroup.com/articles/glassmorphism/)
- **Apple Liquid Glass (iOS 26, Sept 2025).** NN/g (Raluca Budiu, Oct 2025) wrote: "anything placed on top of something else becomes harder to see. Yet here we are, in 2025, with Apple proudly obscuring text, icons, and controls…". The piece also notes looser tap-target spacing. — [NN/g: Liquid Glass Is Cracked](https://www.nngroup.com/articles/liquid-glass) (via search excerpt and secondary coverage)
- An Apple update about two months after launch reportedly let users reduce Liquid Glass transparency. — [RTÉ Brainstorm, Jan 2026](https://rte.ie/brainstorm/2026/0130/1555904-liquid-glass-apple-design-user-experience-ux-problems-issues/) (search-result summary, not fetched)
- **Neumorphism.** Its low contrast and accessibility problems contributed to its decline by 2021, after which glassmorphism became popular — [Wikipedia: Neumorphism](https://en.wikipedia.org/wiki/Neumorphism) (search-result summary)
- Under WCAG, non-decorative UI components need 3:1 contrast against adjacent colours, and neumorphism typically fails this — [LogRocket: Neumorphism UI design](https://blog.logrocket.com/ux-design/neumorphism-ui-design) (search-result summary)
- A history of neumorphism's rise and fall — [Webflow: Neumorphism, its rise and fall](https://webflow.com/blog/neumorphism)
- **Y2K and Frutiger Aero.**
  - Y2K ran from the late 1990s to the early 2000s. Frutiger Aero ran from the mid-2000s to the early 2010s and was named after the Frutiger fonts and Windows Vista's Aero. Its look was glossy "web gloss", skeuomorphic, with blue skies, water, bubbles and humanist fonts.
  - Flat design overshadowed it by 2013–14, formalised with iOS 7.
  - A TikTok/YouTube revival under #frutigeraero began in 2023. — [Dazed](https://www.dazeddigital.com/life-culture/article/58103/1/what-is-frutiger-aero-aesthetic-tiktok-msn-messenger-windows-vista-noughties); [Creative Bloq](https://creativebloq.com/news/frutiger-aero-aesthetic-resurgance); [Webflow: Y2K aesthetic](https://webflow.com/blog/y2k-aesthetic) (search-result summaries)
- **Bento grids.** Most sources credit Apple keynotes and product pages with popularising the pattern (one source ties it to WWDC 2023). Web Designer Depot calls the origin disputed and notes that Microsoft Metro "was effectively Bento UI". — [Web Designer Depot](https://webdesignerdepot.com/what-is-the-bento-ui-trend-and-how-can-you-get-started); [freeCodeCamp](https://www.freecodecamp.org/news/bento-grids-in-web-design/) (search-result summaries)
- **Figma's trend list.** It names these trends:
  - 3D and immersive
  - Experimental navigation (Locomotive, Google Arts & Culture)
  - Vibrant colour and "dopamine design" drawing on Y2K (Lush, Headspace, Starface)
  - Bold, kinetic, variable typography (Glossier, Samsung)
  - Dark mode
  - Motion and scrollytelling
  - Gamified design (Duolingo)
  - Neumorphism
  - Retrofuturism (neon, chrome, pixel art)
  - Maximalism (Spotify, Liquid Death)
  - Collage (La Palatine)
  - Neo-brutalism / "anti-design" (Balenciaga, Diesel, Mailchimp)
  - Sustainable web design

  — [Figma: Web design trends](https://www.figma.com/resource-library/web-design-trends/) (no byline or date visible on the page)

### Inferences — the direction catalogue (22 entries)

Each entry uses the same fields. The type and scale suggestions point to pairings P1–P25 in Q4. The examples are names for reference only and must never be copied.

#### D1. Swiss / Grid-objective
- **Definition:** Typography and a visible grid are the whole visual system; the structure is the image.
- **Roots:** See the Wikipedia citation above (src).
- **Type:** One grotesk family in 2–3 weights (Archivo with its wdth axis, Schibsted Grotesk, Host Grotesk, IBM Plex Sans), plus an optional mono for indexes (P9, P4, P10). Scale ratio 1.333, or up to 1.5 for poster-like heroes. Negative tracking at display sizes. Flush-left, ragged-right.
- **Colour:** Paper white, black, and one signal colour chosen for the brand. Red is the cliché, so avoid it by default. Flat fills only, no gradients.
- **Surfaces:** Radius 0. Hairline 1px rules for structure instead of cards. No shadows.
- **Layout and density:** Medium density. 12-column grid, sometimes made visible. Asymmetric placement, large index numerals, generous gutters.
- **Imagery and motion:** Objective photography and diagrams, cropped to the grid. Motion is minimal: snap, no bounce. No texture.
- **Suits:** Architecture, design studios, cultural institutions, infrastructure and transit, B2B or devtools that want to read as rigorous.
- **Avoid for:** Children's products, warm community brands, emotional consumer goods.
- **Accessibility pitfalls:** Tiny all-caps metadata, hairline-grey rules used as the only separator, and colour (red) as the only signal.
- **Examples (bg):** Teenage Engineering, Experimental Jetset.

#### D2. Editorial / Magazine (Inceptor "editorial")
- **Definition:** Pages that put reading first, modelled on print: serif display, a clear headline hierarchy, bylines, pull quotes, captions.
- **Roots (bg):** Newspaper and magazine design, and art-directed web longform from the 2010s.
- **Type:** An optical-size serif display (Fraunces, Newsreader, Playfair 2, Bodoni Moda) with a text serif or humanist sans (P1, P2, P6). Scale ratio 1.333–1.5. Body text 18–21px with a 60–75ch measure. Use old-style figures, small caps and drop caps.
- **Colour:** Warm paper plus ink plus one accent. A "dark editorial" variant uses an ink background.
- **Surfaces:** Radius 0. Rules for structure (hairline plus thick top rules, column rules). No shadows. An optional paper tone is the only texture.
- **Layout and density:** Text-heavy with little chrome. Either a single column with marginalia, or a multi-column front page with stories at different sizes.
- **Imagery and motion:** Commissioned illustration, or photography with captions and credits. Almost no motion.
- **Suits:** Publications, research, nonprofits, essays, changelogs, documentation hubs.
- **Avoid for:** Transactional apps, dashboards.
- **Accessibility pitfalls:** Hairline serifs at small sizes, light-grey captions, and justified text without hyphenation (rivers).
- **Examples (bg):** The New Yorker, Stripe Press, The Pudding.

#### D3. Quiet minimal / Nordic (absorbs "Scandinavian")
- **Definition:** Restraint as the premium signal: large whitespace, a muted natural palette, few elements, slow pacing.
- **Roots (bg):** Scandinavian functionalism and mid-century modern; the "quiet luxury" fashion discourse around 2023.
- **Type:** A light humanist or geometric sans (Familjen Grotesk, Albert Sans, Jost), or a delicate serif display (Cormorant, Instrument Serif) (P7, P8, P5). Scale ratio 1.25. Body 16–18px with generous leading.
- **Colour:** Desaturated neutrals (stone, oat, fog) and one muted accent. Use tonal steps rather than borders.
- **Surfaces:** Radius 0–4px. Borders are rare. No shadows. No texture, or a faint paper texture.
- **Layout and density:** Low density. Wide margins, few columns, full-bleed images.
- **Imagery and motion:** Soft natural-light product or still-life photography. Slow crossfades (400–700ms).
- **Suits:** Premium consumer, hospitality, furniture, architecture, wellness.
- **Avoid for:** Data-heavy products, discount retail, urgent tasks.
- **Accessibility pitfalls:** Grey-on-oat body text, weights of 300 or lighter at body size, and links with no underline.
- **Examples (bg):** Aesop, HAY, Kinfolk.

#### D4. Japanese-inspired / Ma
- **Definition:** Asymmetric balance and active negative space (*ma*), precise small type, mixed scripts, optional vertical text.
- **Roots (bg):** Post-war Japanese graphic design (e.g. Ikko Tanaka) and Kenya Hara's Muji art direction.
- **Type:** Mincho (Zen Old Mincho, Shippori Mincho, Noto Serif JP) with a gothic (Zen Kaku Gothic New), plus a matched Latin face (EB Garamond) (P23). Scale ratio 1.2–1.25. Wide tracking in labels. Optional `writing-mode: vertical-rl` for short accents.
- **Colour:** Off-white, sumi black, and one traditional colour (vermilion, indigo).
- **Surfaces:** Radius 0, fine lines, no shadows.
- **Layout and density:** Low to medium density. Off-centre focal points.
- **Imagery and motion:** Craft, nature and seasonal imagery. Gentle sequential reveals.
- **Suits:** Craft, tea and food, hospitality, cultural organisations with a genuine Japanese connection.
- **Avoid for:** Products with no cultural tie (risk of pastiche or appropriation), data-heavy UIs.
- **Accessibility and performance pitfalls:** CJK font payloads, vertical text for long Latin passages, small type.
- **Examples (bg):** Muji, Kinto.

#### D5. Dark luxury / Cinematic
- **Definition:** Near-black canvases, monumental high-contrast serif or wide sans, a cream or metallic accent, slow dramatic reveals.
- **Roots (bg):** Luxury print advertising and film title design.
- **Type:** Bodoni Moda (opsz 6–96), Playfair 2 (opsz up to 1200) or Cormorant at very large sizes, with italics for emphasis. Labels in a wide sans (Mona Sans at wdth 125) (P5, P6). Scale ratio 1.5–1.618.
- **Colour:** Background around #0b0b0b–#141414, warm off-white text, one accent. Fake metallic gradients should be rare.
- **Surfaces:** Radius 0. Borders are hairlines at 10–15% white. No shadows or glows. Optional film grain.
- **Layout and density:** Very low density. Full-bleed sections.
- **Imagery and motion:** Dark-key photography and video. Slow scroll-linked reveals that must have a reduced-motion fallback.
- **Suits:** Luxury goods, spirits, hotels, film and entertainment, premium events.
- **Avoid for:** Public services, kids, long reading, utilities.
- **Accessibility pitfalls:** Thin serifs reversed on black lose legibility, grey-on-black text, autoplay video, and gold accent on cream (fails contrast).
- **Examples (bg):** Rolex, Bang & Olufsen.

#### D6. Product clarity (Inceptor "product"; absorbs "bento")
- **Definition:** The real product UI is the hero: screenshots or live components, one sans, a clear CTA, feature bento.
- **Roots:** SaaS marketing; bento popularised by Apple, with roots in Microsoft Metro (src, see above).
- **Type:** One grotesk (Geist, Onest, Figtree, Funnel Sans, Google Sans Flex) plus a mono (P11, P12). Scale ratio 1.2–1.25. Tight display tracking.
- **Colour:** Neutral greys plus one brand hue. Often dark-mode-first.
- **Surfaces:** Radius 8–16px, used consistently. Subtle 1px borders. Soft shadows or none.
- **Layout and density:** Medium density. 12-column grid with bento tiles of varied spans.
- **Imagery and motion:** Real UI, real data, code. UI demos and micro-interactions.
- **Suits:** SaaS, devtools, B2B, apps.
- **Avoid for:** Cultural, editorial or emotional brands.
- **Accessibility pitfalls:** Low-contrast grey text in dark mode, screenshots without alt text or text equivalents, and bento tiles whose visual order differs from DOM order on mobile.
- **Convergence warning:** This is the direction that every unguided generation drifts toward (see Q3). Only use it when the product's own data or UI is genuinely the selling point.
- **Examples:** Apple product pages (src, bento); Linear and Stripe (bg).

#### D7. Data-dense utilitarian / Instrument panel
- **Definition:** Information density is the aesthetic: tables, sparklines, tabular numerals, keyboard-first, no decoration.
- **Roots (bg):** Financial terminals, departure boards, Tufte's "data-ink".
- **Type:** IBM Plex Sans (its wdth axis gives condensed in the same family), Archivo or Roboto Flex, plus Plex Mono, with `font-variant-numeric: tabular-nums` (P4, P9, P3). Scale ratio 1.125–1.2. Base size 13–14px for expert tools, 16px for public-facing ones.
- **Colour:** Neutral background; colour used only for meaning (up/down/alert) from a colour-blind-safe palette.
- **Surfaces:** Radius 0–4px. 1px grid lines. No shadows.
- **Layout and density:** High density. Panels, split views, sticky headers.
- **Imagery and motion:** Charts are the imagery. State transitions only.
- **Suits:** Dashboards, fintech, ops, analytics, admin, research data.
- **Avoid for:** Consumer marketing, first-time users.
- **Accessibility pitfalls:** Red/green-only encoding, small text, table semantics, reflow at 200% zoom, dense focus order.
- **Examples (bg):** Our World in Data's grapher, Grafana.

#### D8. Terminal / Developer
- **Definition:** The CLI or IDE as visual language: monospace, box-drawing characters, prompts, syntax-highlight palettes.
- **Roots:** Terminal and IDE culture. Anthropic explicitly suggests "IDE themes" as an inspiration source (src, Q3).
- **Type:** Mono-first (JetBrains Mono, Martian Mono with wdth, Geist Mono), or Recursive with its MONO and CASL axes (P18). Scale ratio 1.2, mostly expressed through weight. Size layout in `ch` units.
- **Colour:** A themed palette with a dark background and 6–8 ANSI-like accents, or a light "paper terminal".
- **Surfaces:** Radius 0–4px. Box-drawing or 1px borders. No shadows.
- **Layout and density:** Medium-high density on a character grid.
- **Imagery and motion:** Code, ASCII art, diagrams. Instant transitions; a cursor blink used sparingly.
- **Suits:** Devtools, CLIs, infrastructure, hackathons, technical documentation.
- **Avoid for:** General consumers, long prose.
- **Accessibility pitfalls:** Low-contrast "comment" colours, long reading in mono, ASCII art needing `aria-hidden` plus a text alternative, and blinking that lasts more than 5s (WCAG 2.2.2, bg).
- **Examples (bg):** charm.sh, Warp.

#### D9. Raw web / Brutalism
- **Definition:** HTML-default honesty: system fonts, blue underlined links, almost no CSS, instant load.
- **Roots:** Brutalist architecture and 1990s sites (src, NN/g).
- **Type:** The system stack, or a single mono or Times. Browser-default heading scale.
- **Colour:** White, black, link blue, visited purple.
- **Surfaces:** Radius 0, default borders, no shadows, no motion.
- **Layout and density:** High density in plain document flow.
- **Suits:** Personal sites, directories, manifestos, ultra-fast utilities, "anti-marketing" developer brands.
- **Avoid for:** Regulated-trust consumer flows.
- **Accessibility:** Good by default if markup is semantic. Pitfalls are tiny touch targets and link-blue placed on custom backgrounds.
- **Examples:** Craigslist, Drudge Report (src); Hacker News (bg).

#### D10. Neo-brutalism
- **Definition:** Brutalism made orderly and colourful (traits per NN/g, src).
- **Type:** A chunky or wide display face (Archivo Black, Lexend Mega, Bricolage at heavy weights) with a neutral body (P16, P13). Scale ratio 1.333.
- **Colour:** 2–3 saturated colours plus black (src).
- **Surfaces:** Radius 0, or 8–12px with a 2–3px black border. Hard offset shadow (4px 4px 0 #000).
- **Layout and density:** Medium density in blocky cards.
- **Motion:** On press, translate 2–4px and collapse the shadow.
- **Suits:** Creator tools, indie products, education, products aimed at designers or Gen Z.
- **Avoid for:** Luxury, healthcare, conservative finance.
- **Accessibility pitfalls:** Yellow/cyan contrast (src) and visual overload.
- **Convergence warning:** It is now widely templated, so it risks becoming its own cliché (inference).
- **Examples:** Gumroad, Figma brand refresh, Tony's Chocolonely (src).

#### D11. Loud graphic / Poster (Inceptor "bold")
- **Definition:** The page as a poster: flat colour fields, giant type, geometric shapes, diagonals.
- **Roots:** Constructivism, De Stijl and the Bauhaus are the ancestors of modernist graphic design (src, Wikipedia ITS); 1960s–70s supergraphics (bg).
- **Type:** Condensed or wide display (Anybody wdth 50–150, Big Shoulders, Bricolage wdth/opsz; Anton and Bebas are static only) with a plain grotesk body (P13, P14, P15). Scale ratio 1.5–2.0, viewport-scaled with `clamp()`.
- **Colour:** 3–5 saturated flat colours, colour-blocked by section.
- **Surfaces:** Radius 0, with circles used as shapes. No borders, no shadows.
- **Layout and density:** Low to medium density. Diagonal or rotated elements and overlaps.
- **Imagery and motion:** Cut-out photos and geometric illustration. Bold scroll-triggered colour and shape changes.
- **Suits:** Festivals, campaigns, music, energetic consumer brands, launches.
- **Avoid for:** Data products, quiet luxury.
- **Accessibility pitfalls:** White text on yellow or orange, rotated text, all-caps paragraphs.
- **Examples:** Spotify is cited by Figma for maximalism (src); its Wrapped campaigns fit this direction (bg).

#### D12. Kinetic typographic
- **Definition:** Type is the only image. Variable-font axes animate on scroll or hover; everything else stays quiet.
- **Roots (bg):** Film title sequences and motion graphics; OpenType variable fonts (2016).
- **Type:** Expressive variable axes: Anybody (wdth), Roboto Flex (13 axes), Bricolage (opsz/wdth), Fraunces (SOFT/WONK), Shantell Sans (BNCE/INFM), Recursive (CASL/slnt), Handjet (ELSH) (P14). Body in a neutral sans. Size jumps of 3× or more (src, Anthropic). Not modular: driven by the viewport.
- **Colour:** Mono or duotone so the type carries the page.
- **Surfaces:** No borders, no shadows.
- **Layout and density:** Low density.
- **Motion:** The core of the direction. Per Envato, kinetic type works best as a single hero-level moment, not page-wide (src, Q2).
- **Suits:** Agencies, launches, type and creative studios, music, events.
- **Avoid for:** Utilitarian tools, low-power devices, task flows.
- **Accessibility pitfalls:** Vestibular triggers (must honour `prefers-reduced-motion`); text split into per-letter spans breaks screen readers (needs `aria-label` on the parent); axis animation can cause layout shift (CLS).
- **Examples:** Locomotive (src, Figma, experimental navigation); Glossier and Samsung (src, Figma, bold type).

#### D13. Maximalist collage (anti-design is its extreme)
- **Definition:** Layered scrapbook: stickers, torn paper, cut-out photos, clashing type, overlaps.
- **Roots:** Dada collage, punk zines, Memphis Group, 1990s grunge typography (all bg). Figma lists maximalism, collage and anti-design as current trends (src).
- **Type:** Up to 3 display families, with one disciplined body face (Syne, Shrikhand, Bagel Fat One, Gloock + Epilogue) (P17). Ratio 1.618 or more.
- **Colour:** Many colours, clashing on purpose, but always on solid patches behind body text.
- **Surfaces:** Mixed radii. Tape and torn-edge borders. Drop shadows on cut-outs.
- **Texture:** Paper, tape, grain.
- **Layout and density:** High visual density, low text density. Broken, rotated grid.
- **Motion:** Playful, with draggable elements.
- **Suits:** Fashion, music, youth and beverage brands, art events.
- **Avoid for:** Anything task-, trust- or accessibility-critical. NN/g says antidesign backfires outside artist or entertainment audiences (src).
- **Accessibility pitfalls:** Reading order, text over images, visible focus, cognitive load.
- **Examples:** Liquid Death, La Palatine, Diesel (src, Figma).

#### D14. Playful illustrative
- **Definition:** Friendly, rounded, character-driven, bright, sometimes gamified.
- **Roots (bg):** Children's-book illustration; "Corporate Memphis" (2017+) and the backlash against it.
- **Type:** Rounded or soft faces (Fredoka with wdth, Nunito, Baloo 2, Shantell Sans) with Figtree (P20). Scale ratio 1.25–1.333.
- **Colour:** 4–6 bright hues on pastel grounds.
- **Surfaces:** Radius 16–24px and pills. 2px coloured borders. Soft or coloured offset shadows.
- **Imagery:** Custom illustration or mascots, never generic flat people.
- **Motion:** Springy animation and Lottie.
- **Suits:** Education, habit and health consumer apps, kids, community.
- **Avoid for:** Luxury, enterprise, legal or serious finance.
- **Accessibility and ethics pitfalls:** Pastel contrast, motion overload, gamification dark patterns such as streak anxiety (Inceptor's `docs/ETHICS.md` applies).
- **Examples:** Duolingo, Headspace (src, Figma).

#### D15. Tactile & soft-3D (skeuomorphic revival + claymorphism; neumorphism is its failure mode)
- **Definition:** Surfaces that feel physical: material texture, consistent lighting, chunky 3D icons and objects, controls with visible depth.
- **Roots:** Skeuomorphism, displaced by flat design and iOS 7 (src); neumorphism around 2020, declining by 2021 over accessibility (src); claymorphism (bg, unsourced).
- **Type:** A soft neutral sans (DM Sans with opsz, Rethink Sans) (P20, P12). Scale ratio 1.25.
- **Colour:** Mid-tones with one consistent light source. Pastels for clay.
- **Surfaces:** Radius 16–32px. Layered inner and outer shadows. Edges **must** reach 3:1 contrast through a border or tone step, not shadow alone (src).
- **Layout and density:** Low to medium density.
- **Imagery:** 3D renders.
- **Motion:** Press-depth feedback.
- **Suits:** Consumer hardware, music, games, onboarding.
- **Avoid for:** Dense data, long content.
- **Accessibility pitfalls:** Neumorphic low-contrast boundaries, ambiguous pressed versus unpressed state, heavy render assets.
- **Examples (bg):** Airbnb's 2025 "dimensional" icon refresh (unverified).

#### D16. Glass / Translucent
- **Definition:** Frosted translucent layers over a vivid background for depth.
- **Roots:** Windows Aero / Frutiger Aero (src), Microsoft Acrylic (src), the 2020 glassmorphism wave (src), Apple Liquid Glass in 2025 (src).
- **Type:** A neutral sans (Google Sans Flex, Geist). Scale ratio 1.25.
- **Colour:** Mesh or gradient backgrounds with white overlays at 10–30% opacity and 20–40px blur.
- **Surfaces:** Radius 16–28px. 1px highlight border at 20–40% white. Large soft shadows.
- **Motion:** The background parallaxes behind the glass.
- **Suits:** OS-like apps, media players, weather, spatial or 3D.
- **Avoid for:** Text-heavy pages, forms, low-end devices (`backdrop-filter` is costly).
- **Accessibility pitfalls:** Contrast varies over the background (src). Needs a solid fallback via `prefers-reduced-transparency` / `prefers-contrast` (bg; browser support is partial). "Glass everywhere" is also a listed AI tell (Q3).
- **Examples:** Apple iOS 26, Microsoft Fluent Acrylic (src).

#### D17. Y2K & early-web nostalgia (Frutiger Aero, pixel, OS windows)
- **Definition:** Glossy chrome, aqua bubbles, pixel fonts, OS-window chrome, sticker badges.
- **Roots:** See the Y2K and Frutiger Aero citations above (src).
- **Type:** A pixel display face for display only (Bitcount, Pixelify Sans, Silkscreen, Jersey 10, Doto with its ROND axis), a humanist body (Cabin, Figtree), and VT323 or Space Mono (P21). Scale ratio 1.25–1.333.
- **Colour:** Aqua and sky blue, lime and chrome; or Win95 grey.
- **Surfaces:** Radius 0 (Win95) or pill (Aqua). Bevels via inset/outset borders. Glossy highlights.
- **Layout and density:** Window metaphors and draggable panels.
- **Imagery and motion:** Chrome 3D, bubbles, clip-art. Playful motion; use marquee-style animation sparingly.
- **Suits:** Music, fashion, Gen-Z community, games, personal sites, nostalgia products.
- **Avoid for:** Enterprise, healthcare.
- **Accessibility pitfalls:** Pixel fonts at small sizes, bevel-only affordances, gloss reducing contrast.
- **Examples:** Starface (src, Figma, vibrant/Y2K); Poolsuite (bg).

#### D18. Retro-futurist / Space-age
- **Definition:** The future as imagined in 1960s–80s: technical diagrams, dot-matrix, HUD readouts, monochrome plus a signal colour.
- **Roots:** NASA's 1975 graphics standards, Braun industrial design, sci-fi film interfaces (bg). Figma lists retrofuturism as a trend (src).
- **Type:** Wide or extended sans (Mona Sans/Hubot Sans wdth 125, Unbounded, Lexend Zetta), dot-matrix (Doto, Handjet) and mono (Martian Mono) (P22). Scale ratio 1.333.
- **Colour:** Black and white plus signal red or orange, or a 70s earth palette.
- **Surfaces:** Radius 0 or full pill. Technical lines, crosshairs and registration marks.
- **Layout and density:** Medium density, laid out like a technical drawing.
- **Imagery and motion:** Diagrams and renders. Counters and boot-sequence effects, used sparingly.
- **Suits:** Hardware, space and climate tech, deep-tech, audio gear, AI products that want to avoid the purple default.
- **Avoid for:** Food, kids, warm community brands.
- **Accessibility pitfalls:** Dot-matrix legibility, tracked all-caps, flicker (WCAG 2.3.1, bg).
- **Examples (bg):** Nothing, Teenage Engineering.

#### D19. Organic / Natural / Craft
- **Definition:** Warmth from nature and the hand: earthy palette, irregular shapes, hand-drawn marks, paper grain.
- **Roots (bg):** Arts & Crafts movement; 1970s natural-foods packaging.
- **Type:** A soft serif (Fraunces with SOFT=100, Young Serif) with a humanist sans (Karla, Rethink Sans) (P1, P24). Scale ratio 1.25–1.333.
- **Colour:** Derive the palette from the product's actual materials (moss, clay, indigo, rye). The generic **cream + terracotta** combination is now itself flagged as an AI "tasteful default" (src, Q3).
- **Surfaces:** Blob or asymmetric radii, hand-drawn SVG underlines, no shadows.
- **Texture:** Paper grain.
- **Imagery and motion:** Natural-light photography and botanical illustration. Gentle wobble.
- **Suits:** Food, farms, wellness, sustainability, crafts, local businesses.
- **Avoid for:** Fintech precision, devtools.
- **Accessibility pitfalls:** Earth-on-cream contrast, grain over text, hand-lettering supplied as images.
- **Examples (bg):** Patagonia.

#### D20. Civic plain
- **Definition:** Radical plainness so people can finish tasks: one sans, large body text, obvious links, linear pages.
- **Roots:** GOV.UK (2012) and the US Web Design System (bg). The GOV.UK type scale is cited in Q4 (src).
- **Type:** Public Sans or Atkinson Hyperlegible Next (P19, P3). A hand-tuned scale like GOV.UK's 19/24/36/48px.
- **Colour:** White, black, one brand colour, high-visibility focus states.
- **Surfaces:** Radius 0. 2px input borders. No shadows, no motion.
- **Layout and density:** A single main column about two-thirds wide.
- **Suits:** Government, health, legal, utilities, insurance claims, forms-heavy flows, internal tools with broad audiences.
- **Avoid for:** Aspirational launches (although plain can still be branded).
- **Accessibility:** The strongest baseline of any direction. The main risk is stakeholders adding "decoration" later.
- **Examples:** GOV.UK (src); USWDS (bg).

#### D21. Documentary / Archival
- **Definition:** The catalogue or index as the interface: numbered entries, metadata, captions, footnotes, specimen grids.
- **Roots (bg):** Museum and library catalogues, scientific journals.
- **Type:** A text serif (Literata, Source Serif 4, Libre Caslon) with a mono for metadata (IBM Plex Mono, Red Hat Mono) (P2, P10, P25). Scale ratio 1.2–1.25.
- **Colour:** Archival paper, ink, and one "stamp" colour.
- **Surfaces:** Radius 0. Table rules. No shadows.
- **Layout and density:** High information density. Index lists, tables, thumbnail grids.
- **Imagery and motion:** Unretouched scans with accession-style IDs. Filters instead of animation.
- **Suits:** Research, archives, museums, open data, knowledge bases, investigations, portfolios with many works.
- **Avoid for:** High-conversion consumer pages.
- **Accessibility pitfalls:** Tiny mono metadata, table semantics, document scans without transcripts.
- **Examples (bg):** Are.na, Cooper Hewitt Collections.

#### D22. Risograph / Print-artifact
- **Definition:** Simulated print: 2–3 spot inks, overprint blending, misregistration, halftones, grain.
- **Roots (bg):** Riso stencil duplicators and the zine and indie-press scene. Texture is cited as a 2026 anti-AI trend (src, Q2).
- **Type:** Chunky grotesk or slab plus mono (P16, P13). Scale ratio 1.333.
- **Colour:** Fluorescent pink, blue and yellow, combined with `mix-blend-mode: multiply`.
- **Surfaces:** Radius 0. Offset colour duplicates as the "shadow".
- **Texture:** SVG `feTurbulence` grain and halftoned images.
- **Suits:** Indie publishers, bookshops, festivals, education, music.
- **Avoid for:** Precision data, luxury.
- **Accessibility pitfalls:** Fluorescent text contrast, multiply overlaps that reduce contrast, a misregistered duplicate of body text, grain over text.
- **Examples:** None verified (see Gaps).

#### Dropped or merged
- **Neumorphism:** Merged into D15 as a named anti-pattern.
- **Bento:** Merged into D6 as a layout pattern.
- **Anti-design:** Merged into D13 as its extreme setting.
- **Scandinavian:** Merged into D3.
- **Pixel / early web:** Merged into D17.
- **"Dark editorial":** Treated as a combination. Any direction can be crossed with light or dark, and dedalo should name such combinations explicitly (e.g. "D2 × dark").

### Gaps
- The roots and examples tagged (bg) were not verified this session. These are D2–D5, D7, D8, D12–D14, D18, D19 and D21, plus the claymorphism origin. A report writer should present them as illustrative.
- No verified live example was found for risograph (D22) or claymorphism (D15).
- No primary source was found that counts how common neo-brutalism has become since 2024. The "cliché risk" note in D10 is an inference.

---

## Q2. What are 2025–2026 trend reports saying, and which trends are fading?

### Takeaway
The 2026 trend coverage is mostly vendor and agency blogs; no Awwwards annual report was found. Those blogs agree on four themes:
1. Expressive and kinetic typography.
2. Texture and imperfection (grain, risograph, hand-drawn) as an explicit reaction to "AI sameness".
3. Maximalism, collage and retro (80s/90s/Y2K).
4. Neo-brutalism.

What is fading or contested:
- Neumorphism has been in decline since about 2021.
- Glassmorphism was revived by Apple's Liquid Glass but criticised heavily on usability.
- Bento is described as at peak.
- The default "AI look" (purple gradient, Inter, centred hero) is now treated as a negative signal.

### Cited Findings
- 2026 roundups frame most trends as pushback against AI-generated sameness, through restraint, raw texture or organic warmth. They list kinetic type, broken grids and the "return of visual personality". Envato notes that kinetic typography works best as a single hero-level moment rather than page-wide. — [Envato Elements: Web design trends 2026](https://elements.envato.com/learn/web-design-trends); [Bubble: What's in and what's out](https://bubble.io/blog/web-design-trends/) (search-result summaries)
- The defining 2026 theme in one report is a reaction against the flat AI-default look, using grain, paper, risograph print artifacts, halftones, hand-drawn marks and analog photography to signal authenticity. On the web this means a subtle CSS grain or an animated SVG noise overlay instead of heavy WebGL. — [Really Good Designs: Graphic design trends 2026](https://reallygooddesigns.com/graphic-design-trends-2026/); [Fireart: Tactile brutalism](https://fireart.studio/blog/the-best-web-design-trends/) (search-result summaries)
- Large, strong type dominates award galleries, and viewport-scaled and kinetic type is replacing generic hero images. — [TopCSSGallery: Trends dominating award galleries 2026](https://www.topcssgallery.com/blog/web-design-trends-dominating-award-galleries/) (search-result summary)
- Figma lists vibrant/"dopamine" colour, bold kinetic type, maximalism, collage, retrofuturism and neo-brutalism/anti-design as trends. It also says dark mode, gradients and playful motion have "become baseline expectations". — [Figma](https://www.figma.com/resource-library/web-design-trends/)
- Bento opinion is split. Web Designer Depot says many experts argue bento is "already at peak popularity". ABP.io expects it to "remain a staple in 2026". Bubble files it under established rather than new trends. — [Web Designer Depot](https://webdesignerdepot.com/what-is-the-bento-ui-trend-and-how-can-you-get-started); [ABP.io](https://abp.io/community/articles/ui-ux-trends-that-will-shape-2026-bx4c2kow); [Bubble](https://bubble.io/blog/web-design-trends/) (search-result summaries)
- One commentator notes that glass surfaces, bento sections and hard-shadow cards all show up on the same page, which is why trend lists lump them together. — search-result summary of the bento discussion (source not isolated; see the URLs above)
- Neumorphism declined by 2021 over contrast and accessibility, and glassmorphism followed — [Wikipedia: Neumorphism](https://en.wikipedia.org/wiki/Neumorphism) (search-result summary)
- Liquid Glass (Apple, Sept 2025) drew an NN/g usability critique, and Apple later let users reduce transparency — [NN/g](https://www.nngroup.com/articles/liquid-glass); [RTÉ](https://rte.ie/brainstorm/2026/0130/1555904-liquid-glass-apple-design-user-experience-ux-problems-issues/) (search-result summaries)
- The Frutiger Aero revival since 2023 is driven by online communities and nostalgic hopefulness — [Creative Bloq](https://creativebloq.com/news/frutiger-aero-aesthetic-resurgance) (search-result summary)
- WebAIM's 2026 scan of the top one million home pages reportedly found detectable WCAG failures on 95.9% of them. — reported via a secondary blog in search results; **not verified** against WebAIM

### Inferences
**Rising or strong in 2025–26, by direction:**
- D12 Kinetic typographic
- D22 Risograph and D19 Organic (texture and authenticity)
- D13 Maximalist collage
- D17 and D18 (retro and retro-futurism)
- D10 Neo-brutalism
- D2 and D21 (editorial and archival)

The last pair is a common "human" counter-signal to AI sameness. That is my inference from the anti-sameness framing; no source counts it.

**Fading, plateaued or risky:**
- Neumorphism (dropped).
- Glass (contested; acceptable only with solid fallbacks).
- Bento-as-default (plateau).
- Purple and indigo gradients, Inter-only typography, Corporate-Memphis-style flat people (the last is bg).

**Implication for dedalo:** treat "trend" as a weak signal. Trend lists are largely vendor marketing and contradict each other. Fit to the product (Q5) should drive the choice, with trends used only to flag directions that will soon look dated (glass, bento-only pages).

### Gaps
- No Awwwards annual report, Webflow 2026 trends post, Adobe trend report, Smashing 2026 piece, Muzli roundup or Pentagram commentary was retrieved. Searches surfaced only secondary blogs.
- Figma's State of the Designer 2026 statistic (72% using generative AI) appeared only second-hand and is unverified.
- No quantitative data (e.g. share of Awwwards Sites of the Day by style) was found for any trend.

---

## Q3. What makes an interface read as "AI-generated/generic", and how does each direction escape it?

### Takeaway
The "AI look" comes from what Anthropic calls **distributional convergence**: models sample from the high-probability centre of their training data. The result is purple gradients on white, Inter/Roboto/system fonts, a centred hero with three feature cards, untouched shadcn styling, glass everywhere and minimal motion. Banning those defaults just moves the convergence to second-order defaults (Space Grotesk; "tasteful" cream + terracotta; monochrome). So the fix is a **structured, product-driven choice among genuinely different directions** plus a memory of what earlier projects already used. A ban-list on its own does not work.

### Cited Findings
- Anthropic (12 Nov 2025):
  - Models "sample from this high-probability center". Unguided output tends to Inter, Roboto, Arial, Open Sans, Lato or system fonts, "purple gradients on white backgrounds", solid backgrounds, predictable layouts and minimal animation.
  - Recommendations: "Pick one distinctive font, use it decisively"; extreme weight contrast (100/200 vs 800/900); size jumps of 3× or more; "Commit to a cohesive aesthetic. Use CSS variables"; dominant colours with sharp accents rather than evenly distributed palettes; one orchestrated page load with staggered reveals rather than scattered micro-interactions; atmospheric backgrounds (layered gradients, geometric patterns); and drawing on IDE themes and cultural aesthetics.
  - It notes that Claude still converges on Space Grotesk.

  — [Anthropic: Improving frontend design through Skills](https://claude.com/blog/improving-frontend-design-through-skills); companion notebook [Prompting for frontend aesthetics](https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics)
- A proposed change to Anthropic's public skills repo lists Inter, Roboto, Arial, system fonts and purple gradients as things to avoid. One version also bans Space Grotesk. It is an open PR whose merge status was not confirmed. — [anthropics/skills PR #210](https://github.com/anthropics/skills/pull/210/files) (search-result summary)
- The typical result is described as "purple or indigo gradient, Inter font, centred hero, three rounded feature cards", along with "untouched shadcn" and "glass everywhere". Sources disagree on whether Inter itself is the problem or only the *absence of a decision* is. — [925 Studios](https://www.925studios.co/blog/ai-slop-design-tells); [Superdesign: Why AI design looks generic](https://superdesign.dev/blog/why-ai-design-looks-generic); [Joshua Snoddy](https://www.joshuasnoddy.com/blog/why-ai-websites-look-the-same/) (search-result summaries; vendor and opinion pieces)
- An audit tool's description names both "purple-gradient slop" and "the 'tasteful' defaults (cream + terracotta, mono chrome)" as AI tells — [GitHub: avoid-ai-design](https://github.com/funboy322/avoid-ai-design) (search-result listing)
- One explanation is that human raters score "safe" above "interesting", which reinforces sameness — search-result summary of the [Rottoways](https://rottoways.com/blog/ai-generated-website-looks-generic) and [Booplex](https://booplex.com/blog/what-is-ai-design-slop) pieces (opinion)

### Inferences — generic tell → escape route

| Generic tell | Why it reads as generic | Escape (direction examples) |
|---|---|---|
| Purple or indigo → blue gradient on white | The modal training-data palette (src) | Choose the colour *strategy* first: monochrome + signal (D1, D18), spot inks (D22), material-derived (D19), semantic-only (D7), dark + one accent (D5) |
| Inter, Roboto or system font everywhere | A non-decision (src) | Pick a pairing from Q4 tagged for the direction, and use one distinctive face decisively |
| Second-order defaults: Space Grotesk, cream + terracotta, monochrome, Instrument Serif headline + sans | Convergence moves to the next most likely option (src for the first three; Instrument Serif is my inference) | Keep a **registry of pairings and palettes already used** by Inceptor projects, and penalise repeats |
| Centred hero → 3 feature cards → logos → testimonials → pricing → FAQ | The template skeleton | Use the layout model native to the direction: asymmetric grid (D1), single column with marginalia (D2), index list (D21), poster stack (D11), window desktop (D17), live product panel (D7) |
| Untouched shadcn (uniform 8px radius, soft shadow, 1px grey border on every card) | Library defaults read as "no designer" | Re-token radius, border and shadow per direction: 0 + rules (D1, D2, D20), thick border + hard shadow (D10), 24px + springy (D14), bevels (D17) |
| Glass panels everywhere | Over-used since 2020 (src) | Use glass only in D16, with solid fallbacks |
| Emoji or generic line icons as feature bullets | No visual language of its own (bg; lucide is Inceptor's default icon set) | Index numerals (D1, D21), custom glyphs, typographic markers, or no icons |
| Generic fade-up on every element, or no motion at all | The "minimal animations" default (src) | One orchestrated moment per direction: type-axis animation (D12), shadow-press (D10), slow crossfade (D3), instant (D7, D9) |
| Flat solid background | Called out by Anthropic (src) | Direction-appropriate atmosphere: grain (D19, D22), rules and grid (D1), paper tone (D2), field colour blocks (D11) |
| Abstract 3D blobs or gradient meshes as the hero image | Stock "AI future" imagery (inference) | Use the product's own artefact (dedalo step 3: "one thing only this product has") |

- **Inference:** Inceptor's three current looks already escape the purple/Inter trap. But "product" (centred hero, one sans) sits closest to the convergence centre. It should be opt-in only when the product UI is the selling point, never a fallback.

### Gaps
- No measured study (as opposed to blog opinion) was found that quantifies which fonts or palettes AI site builders default to. The Space Grotesk claim rests on Anthropic's own observation.
- The claim that Instrument Serif has become a second-order default is my inference and was not measured.

---

## Q4. Typography: pairing principles, scale per direction, and verified Fontsource availability

### Takeaway
- **How to pair:** Pair on structural contrast with shared metrics: matched x-height, a clearly different classification or weight, never "almost the same". Superfamilies (Source, IBM Plex, Instrument, Mona/Hubot, Atkinson) are the lowest-risk option.
- **Scale by direction:** Use tight ratios (1.125–1.25) for dense and civic UIs, and wide ratios (1.333–1.618, or viewport-driven) for editorial, poster and kinetic directions.
- **Availability:** All 25 pairings below use families verified on Fontsource's API on 2026-12-04. Every one is OFL-1.1, and most are variable. Popular "free" faces from Fontshare and from Pangram Pangram, a commercial foundry, are **not** on Fontsource and must not be used.

### Cited Findings
- **Pairing principles (TypeTogether, Veronika Burian & José Scaglione, Jun 2020):**
  - Match x-heights, because Latin text is read along the x-height: "matching x-heights will ensure that distinct fonts fit each other more graciously".
  - Group faces as organic (broad-nib derived) or mechanical, and pair within a class for harmony.
  - Small text needs low stroke contrast; display faces can be more refined.
  - Match proportions unless you deliberately want to change the reading pace.
  - Within a superfamily, choose styles that contrast enough, because "if fonts look too much alike, it will seem like an error".

  — [TypeTogether: Typographic matchmaking](https://www.typetogether.com/typographic-matchmaking)
- Superfamily members share cap height, x-height and baseline, and a superfamily often provides enough contrast without a second typeface — [Google Fonts Knowledge: Pairing within a superfamily](https://fonts.google.com/knowledge/choosing_type/pairing_typefaces_within_a_family_superfamily); [Typekit: Type study, pairing typefaces](https://blog.typekit.com/2012/05/23/type-study-pairing-typefaces/) (search-result summaries)
- Anthropic's guidance: extreme weight contrast (100/200 vs 800/900) and size jumps of 3× or more — [Anthropic](https://claude.com/blog/improving-frontend-design-through-skills)
- **Modular scale conventions:** minor third 1.2, major third 1.25, perfect fourth 1.333, perfect fifth 1.5, golden ratio 1.618. One lightly sourced rule of thumb: about 1.2 for UI, 1.5 or more for editorial. — [Skill-wiki: Type scale modular](https://skill-wiki.github.io/atom/frontend-design/fact-type-scale-modular); [Creative Market: Typographic scale](https://creativemarket.com/blog/typographic-scale) (search-result summaries; conventions, not standards)
- **GOV.UK type scale:**
  - Body text is 19px/25px.
  - Desktop headings: XL 48/50, L 36/40, M 24/30, S 19/25. Mobile shrinks the headings (XL 32/35), while body text stays at 19px.
  - The breakpoint is 640px, and every line height is a multiple of 5px.

  — [GOV.UK Design System: Type scale](https://design-system.service.gov.uk/styles/type-scale/)
- **Fontsource catalogue (API, fetched 2026-12-04):** 2,103 families, of which 573 are variable. Licences: OFL-1.1 2,059; Apache-2.0 36; UFL-1.0 5; CC0, Unlicense and MIT 1 each. — [Fontsource API](https://api.fontsource.org/v1/fonts)
- **Verified per-family data** (each row comes from `api.fontsource.org/v1/fonts`, with axes from `api.fontsource.org/v1/variable/<id>`; page at `fontsource.org/fonts/<id>`). All are **OFL-1.1**.

| Fontsource id | Variable? | Axes / weights | Category |
|---|---|---|---|
| fraunces | yes | ital, opsz 9–144, wght 100–900, SOFT 0–100, WONK 0–1 | serif |
| newsreader | yes | ital, opsz 6–72, wght 200–800 | serif |
| source-serif-4 | yes | ital, opsz 8–60, wght 200–900 | serif |
| literata | yes | ital, opsz 7–72, wght 200–900 | serif |
| playfair (v2) | yes | ital, opsz 5–1200, wdth 87.5–112.5, wght 300–900 | serif |
| playfair-display | yes | wght 400–900, ital | serif |
| bodoni-moda | yes | ital, opsz 6–96, wght 400–900 | serif |
| cormorant / cormorant-garamond | yes | ital, wght 300–700 | serif |
| eb-garamond | yes | wght 400–800, ital | serif |
| libre-caslon-text / libre-caslon-display | **no** (static) | 400–700 / 400 | serif |
| instrument-serif | **no** (static) | 400 + italic only | serif |
| dm-serif-display / dm-serif-text | **no** (static) | 400 + italic | serif |
| young-serif, gloock | **no** (static) | 400 | serif |
| hedvig-letters-serif | yes | opsz 12–24, single weight 400 | serif |
| piazzolla | yes | ital, opsz 8–30, wght 100–900 | serif |
| noto-serif-jp | yes | wght 200–900 | serif |
| zen-old-mincho, shippori-mincho, zen-kaku-gothic-new | **no** (static) | multiple weights | serif / sans |
| bricolage-grotesque | yes | opsz 12–96, wdth 75–100, wght 200–800 | sans |
| hanken-grotesk | yes | ital, wght 100–900 | sans |
| instrument-sans | yes | ital, wdth 75–100, wght 400–700 | sans |
| schibsted-grotesk | yes | ital, wght 400–900 | sans |
| familjen-grotesk | yes | ital, wght 400–700 | sans |
| archivo | yes | ital, wdth 62–125, wght 100–900 | sans |
| archivo-black | **no** (static) | 400 | sans |
| ibm-plex-sans | yes | ital, wdth 75–100, wght 100–700 | sans |
| ibm-plex-serif, ibm-plex-mono | **no** (static) | 100–700 + italic | serif / mono |
| source-sans-3, source-code-pro | yes | wght 200–900 + italic | sans / mono |
| public-sans | yes | ital, wght 100–900 | sans |
| atkinson-hyperlegible-next / -mono | yes | ital, wght 200–800 | sans / mono |
| geist / geist-mono | yes | ital, wght 100–900 | sans / mono |
| onest | yes | wght 100–900 | sans |
| figtree | yes | ital, wght 300–900 | sans |
| funnel-display / funnel-sans | yes | wght 300–800 | display / sans |
| google-sans-flex | yes | wght 100–900 (added to Fontsource Oct 2026) | sans |
| albert-sans | yes | ital, wght 100–900 | sans |
| jost | yes | ital, wght 100–900 | sans |
| karla | yes | ital, wght 200–800 | sans |
| rethink-sans | yes | ital, wght 400–800 | sans |
| work-sans | yes | ital, wght 100–900 | sans |
| dm-sans | yes | ital, opsz 9–40, wght 100–1000 | sans |
| mona-sans / hubot-sans | yes | ital, wdth 75–125, wght 200–900 | sans |
| anybody | yes | ital, wdth 50–150, wght 100–900 | display |
| big-shoulders (also -display, -text) | yes | opsz 10–72, wght 100–900 | display |
| unbounded | yes | wght 200–900 | sans |
| lexend / lexend-mega / lexend-zetta | yes | wght 100–900 | sans |
| syne | yes | wght 400–800 | sans |
| syne-mono | **no** (static) | 400 | mono |
| epilogue | yes | ital, wght 100–900 | sans |
| sora | yes | wght 100–800 | sans |
| commissioner | yes | slnt, wght 100–900, FLAR, VOLM | sans |
| roboto-flex | yes | opsz, slnt, wdth 25–151, wght 100–1000, GRAD + 8 parametric axes | sans |
| recursive | yes | slnt, wght 300–1000, CASL, CRSV, MONO | sans / mono |
| fredoka | yes | wdth 75–125, wght 300–700 | sans |
| nunito | yes | ital, wght 200–1000 | sans |
| shantell-sans | yes | ital, wght 300–800, BNCE, INFM, SPAC | display |
| jetbrains-mono | yes | ital, wght 100–800 | mono |
| martian-mono | yes | wdth 75–112.5, wght 100–800 | mono |
| chivo-mono | yes | ital, wght 100–900 | mono |
| red-hat-mono | yes | ital, wght 300–700 | mono |
| spline-sans-mono | yes | ital, wght 300–700 | mono |
| space-grotesk | yes | wght 300–700 | sans |
| space-mono, dm-mono, vt323 | **no** (static) | — | mono |
| doto | yes | wght 100–900, ROND 0–100 | dot-matrix |
| handjet | yes | wght 100–900, ELGR, ELSH | display |
| bitcount (+ grid/prop variants) | yes | wght 100–900 | pixel |
| pixelify-sans | yes | wght 400–700 | pixel |
| silkscreen, jersey-10, press-start-2p | **no** (static) | — | pixel |
| cabin | yes | ital, wght 400–700 | humanist sans |
| inter / inter-tight | yes | ital, opsz 14–32 (Inter), wght 100–900 | sans |

- **Fontsource catalogue quirks:**
  - Geist has two entries. `geist` is the Google-sourced, variable entry. `geist-sans` is an older static entry of type "other".
  - `roboto-slab` is Apache-2.0 rather than OFL.
  - `commit-mono` and `monaspace-*` are OFL but static, from the "other" source type.

  — [Fontsource API](https://api.fontsource.org/v1/fonts)
- **Not on Fontsource** (the ids returned no match on 2026-12-04): satoshi, general-sans, clash-display, cabinet-grotesk, switzer, gambetta (all Fontshare), neue-montreal (Pangram Pangram), a bare `bodoni` id (use bodoni-moda or libre-bodoni), and instrument-sans-condensed (use instrument-sans at wdth 75). — [Fontsource API](https://api.fontsource.org/v1/fonts)
- Inceptor already installs the variable packages of Fraunces, Hanken Grotesk and JetBrains Mono, with fallback metrics generated by `scripts/font-fallbacks.mjs`. That follows the `@fontsource-variable/<id>` naming; static families use `@fontsource/<id>`. — `CLAUDE.md` (stack table)

### Inferences — pairing catalogue (25)

- Packages: `@fontsource-variable/<id>` when the family is variable, otherwise `@fontsource/<id>`.
- All pairings are OFL-1.1.
- "Dn" tags refer to the directions in Q1.

| # | Name | Display | Text | Mono (optional) | Directions | Notes |
|---|---|---|---|---|---|---|
| P1 | Warm editorial (Inceptor default) | Fraunces (var) | Hanken Grotesk (var) | JetBrains Mono (var) | D2, D19 | Use the SOFT/WONK/opsz axes to make it your own; SOFT 100 + WONK 0 gives an organic feel |
| P2 | Newsroom | Newsreader (var, opsz) | Instrument Sans (var) | IBM Plex Mono (static) | D2, D21 | Newsreader's opsz runs from headline to caption |
| P3 | Source superfamily | Source Serif 4 (var, opsz) | Source Sans 3 (var) | Source Code Pro (var) | D20, D21, D7 | Shared metrics; low risk |
| P4 | Plex system | IBM Plex Sans (var, wdth = condensed) | IBM Plex Serif (static) | IBM Plex Mono (static) | D7, D21, D1 | Only Plex Sans is variable |
| P5 | Couture | Bodoni Moda (var, opsz 6–96) | Albert Sans (var) | DM Mono (static) | D5, D3 | Keep Bodoni at ≥32px or let opsz handle small sizes |
| P6 | Big optical | Playfair v2 (var, opsz up to 1200, wdth) | Karla (var) | — | D2, D5 | Use **Playfair**, not the overused Playfair Display (bg) |
| P7 | Quiet serif | Instrument Serif (**static** 400 + italic) | Instrument Sans (var) | Geist Mono (var) | D3, D5 | Same-foundry pair; no bold display weight; likely already common (inference) |
| P8 | Nordic reading | Familjen Grotesk (var) | Literata (var, opsz) | — | D3, D2 | Sans headlines over a serif body inverts the editorial default |
| P9 | Grotesk grid | Archivo (var, wdth 62–125) | Archivo | Chivo Mono (var) | D1, D11, D7 | One family covers condensed headlines to wide labels |
| P10 | News grotesk | Schibsted Grotesk (var) | Literata (var) | Red Hat Mono (var) | D21, D2, D1 | |
| P11 | Product neutral | Geist (var) | Geist | Geist Mono (var) | D6, D8 | Strongly associated with one platform's own brand (bg); avoid unless that fits |
| P12 | Product warm | Funnel Display (var) | Funnel Sans (var) | Red Hat Mono (var) | D6, D15 | Alternatives: Onest, Figtree, Google Sans Flex |
| P13 | Loud poster (Inceptor "bold") | Bricolage Grotesque (var, opsz + wdth) | Hanken Grotesk (var) | Martian Mono (var) | D11, D10, D22 | |
| P14 | Stretch / kinetic | Anybody (var, wdth 50–150) | Archivo (var) | Martian Mono (var, wdth) | D12, D11 | Width axes for scroll-linked animation |
| P15 | Condensed signage | Big Shoulders (var, opsz) | Public Sans (var) | IBM Plex Mono | D11, D20, D7 | Origin as a City of Chicago face is bg |
| P16 | Neo-brutal | Archivo Black (static) or Lexend Mega (var) | Work Sans (var) | Space Mono (static) | D10, D22 | |
| P17 | Art school | Syne (var) | Epilogue (var) | Syne Mono (static) | D13, D11 | |
| P18 | Terminal | Martian Mono (var) **or** Recursive (MONO/CASL) | JetBrains Mono (var) or Recursive sans | — | D8, D14 (Recursive casual) | Recursive alone is a full superfamily |
| P19 | Civic accessible | Public Sans (var) | Atkinson Hyperlegible Next (var) | Atkinson Hyperlegible Mono (var) | D20 | Body ≥19px per the GOV.UK precedent |
| P20 | Rounded friendly | Fredoka (var, wdth) | Nunito (var) | — | D14, D15 | Shantell Sans (BNCE/INFM) for playful accents |
| P21 | Pixel nostalgia | Bitcount / Pixelify Sans / Doto (var) | Cabin (var) | VT323 (static) | D17, D18 | Pixel faces for display only |
| P22 | Space-age | Mona Sans (var, wdth 125) | Hubot Sans or Mona Sans | Martian Mono; Doto for readouts | D18, D6 | GitHub superfamily (bg); wide axes |
| P23 | Mincho & gothic | Zen Old Mincho or Noto Serif JP (var) | Zen Kaku Gothic New (static) | — | D4 | Latin companion: EB Garamond; mind CJK payload and subset |
| P24 | Craft serif | Young Serif (static) | Rethink Sans (var) | — | D19 | Alternative display: Gloock (static, high contrast) |
| P25 | Archive Caslon | Libre Caslon Display (static) | Libre Caslon Text (static) | Red Hat Mono (var) | D21, D2 | All static; subset tightly |

**Flags for dedalo:**
- *Avoid as a primary face without a stated reason:*
  - Inter, Roboto, Open Sans, Lato and Arial (src, Anthropic).
  - Space Grotesk (src, the second-order default).
  - Poppins, Montserrat and Playfair Display, which are ubiquitous (bg).
- *Static-only families* lose weight flexibility, so plan the weights in advance:
  - Instrument Serif, the DM Serif pair, Libre Caslon, IBM Plex Serif and Plex Mono, Space Mono, Young Serif.
- *Never* Fontshare or commercial "free for personal use" faces; they are not on Fontsource.

**Suggested scale ratio per direction** (conventions, not standards):

| Ratio | Directions |
|---|---|
| 1.125–1.2 | D7 |
| 1.2–1.25 | D4, D6, D8, D16, D20 (or the GOV.UK hand-tuned steps), D21 |
| 1.25–1.333 | D1, D3, D10, D14, D15, D17, D18, D19, D22 |
| 1.333–1.5 | D2 |
| 1.5–1.618 | D5, D11 |
| ≥1.618 or viewport `clamp()` | D12, D13 |

- Also set a type-contrast rule per direction. Examples: D12 and D11 use Anthropic's 100/200 vs 800/900 weight extremes; D20 and D7 limit themselves to two weights.

### Gaps
- Licence texts were taken from Fontsource API metadata (the `license` field). I did not open each specimen page on fonts.google.com.
- The Fontshare licence (believed to be the "ITF Free Font License") was not verified. The exclusion here rests only on the fonts being absent from Fontsource.
- I did not verify that every family's npm package is published under both `@fontsource` and `@fontsource-variable`. The convention is inferred from Inceptor's own installed packages and the API's `variable` flag.
- x-height compatibility between the paired faces was not measured. The pairings are judgement calls and should be checked visually in sketches.
- Fontsource's typewolf/fontpair/fontsinuse-style usage data was not consulted, so popularity and overuse claims (Playfair Display, Poppins, Montserrat, Instrument Serif) are unmeasured.

---

## Q5. How to make direction choice structured (product attributes → candidate directions; moodboard → stylescape → direction)

### Takeaway
Agencies settle visual direction *before* detailed design. They go from a moodboard (borrowed references that capture a feeling) to a stylescape (an original composition close to the end product) to a chosen direction. Some studios present a deliberate temperature spread (mild / medium / hot).

For an agent, the same discipline is a three-step procedure:
1. Score the product's attributes against each direction.
2. Apply hard exclusions for trust and accessibility.
3. Pick 3–6 survivors that differ from each other on at least 3 token axes, including one "safe" option, one "stretch" and one "hot".

### Cited Findings
- A moodboard captures a feeling through borrowed, loosely gathered inspiration. A stylescape is an original, composed design that proposes the actual visual direction and gives "a more accurate idea of how the end product might look". The sequence is brand strategy → stylescape → final design, and stylescapes are the point where changes are "a conversation rather than a rebuild". — [Scylla Group: What is a stylescape (Jul 2026)](https://scyllagroup.com/insights/2026/what-is-a-stylescape/); [Red Fern](https://red-fern.co.uk/?p=4653); [Yes& Agency](https://yesandagency.com/?p=167) (search-result summaries)
- One studio's process gives a creative lead the stylescapes, takes discovery input from a strategist, and has the client pick. It builds three options per project: "Mild" (restrained), "Medium" (closer to expectations, the safe bet) and "Hot". — search-result summary of the [Weekly SOP: Stylescapes](https://weeklysop.substack.com/p/stylescapes-visual-direction-before) / stylescape sources. This is one studio's practice, not an industry standard.
- On fit to audience: NN/g says antidesign backfires unless the audience is designers or artists, or the product is entertainment, and that brutalist styling is safe if limited to the visual layer — [NN/g](https://www.nngroup.com/articles/brutalism-antidesign/)
- On accessibility exclusions: glass needs contrast checks and simple backgrounds ([NN/g](https://www.nngroup.com/articles/glassmorphism/)); neumorphism typically fails 3:1 non-text contrast ([LogRocket](https://blog.logrocket.com/ux-design/neumorphism-ui-design), search summary); neobrutalist bold colours "must meet text-contrast standards" ([NN/g](https://www.nngroup.com/articles/neobrutalism/))
- dedalo's existing procedure already requires several directions on a nameable axis, real product copy, rendering each sketch before showing it, and finding "one thing only this product has" — `.claude/agents/dedalo.md`

### Inferences — a selection procedure dedalo could use

**1. Profile the product on 8 attributes** (each takes one value):
- **Primary job:** read / buy-decide / do-a-task / monitor / explore-express
- **Audience expertise:** general public / prosumer / expert
- **Trust stakes:** low / medium / high (money, health, legal, government)
- **Data density:** low / medium / high
- **Tone:** sober / warm / playful / provocative / aspirational
- **Brand age:** new challenger / established / heritage
- **Accessibility criticality:** standard AA / broad public (older, low-vision, low-literacy)
- **Device and performance:** high-end / mixed / low-end or low-bandwidth

**2. Hard exclusions, applied before any scoring:**
- *If trust is high or accessibility is broad-public:*
  - Exclude D13 (anti-design end), D16 for core flows, D12 beyond a single hero, D17 pixel faces for body text, and D22 multiply-on-text.
  - Keep D20, D2, D3, D7 and D21 as the default pool.
- *If the device tier is low-end:*
  - Exclude D16 (`backdrop-filter`), D12 with scroll-linked axes, heavy D15 renders, and D4 with full CJK payloads (unless subset).
- *If the audience is expert and density is high:* D7, D8 or D21 must appear in the set.
- *If the product has no genuine cultural tie:* exclude D4.

**3. Fit matrix** (● strong, ○ possible, blank = poor):

| Direction | Read | Buy-decide | Task | Monitor | Express | Sober | Warm | Playful | Provocative | Aspirational | High trust |
|---|---|---|---|---|---|---|---|---|---|---|---|
| D1 Swiss | ○ | ● | ○ | ○ | ○ | ● | | | ○ | ○ | ● |
| D2 Editorial | ● | ○ | | | ○ | ● | ● | | | ○ | ● |
| D3 Quiet minimal | ○ | ● | | | | ● | ○ | | | ● | ○ |
| D4 Ma | ○ | ● | | | ○ | ● | ○ | | | ● | ○ |
| D5 Dark luxury | | ● | | | ○ | | | | ○ | ● | ○ |
| D6 Product clarity | | ● | ● | ○ | | ● | ○ | | | | ● |
| D7 Data-dense | | | ● | ● | | ● | | | | | ● |
| D8 Terminal | ○ | ● | ● | ○ | ○ | ○ | | ○ | ○ | | ○ |
| D9 Raw web | ● | | ● | | ○ | ● | | | ● | | ○ |
| D10 Neo-brutal | | ● | ○ | | ● | | ○ | ● | ● | | |
| D11 Loud poster | | ● | | | ● | | ○ | ● | ● | ○ | |
| D12 Kinetic | | ○ | | | ● | | | ○ | ● | ● | |
| D13 Collage | | ○ | | | ● | | | ● | ● | | |
| D14 Playful | | ● | ● | | ○ | | ● | ● | | | ○ |
| D15 Tactile | | ● | ○ | | ○ | | ● | ● | | ○ | |
| D16 Glass | | ○ | ○ | ○ | ○ | | | | | ● | |
| D17 Y2K | | ○ | | | ● | | ○ | ● | ● | | |
| D18 Retro-future | ○ | ● | | ○ | ● | ○ | | | ● | ● | ○ |
| D19 Organic | ○ | ● | | | ○ | | ● | ○ | | ○ | ○ |
| D20 Civic | ○ | | ● | | | ● | ○ | | | | ● |
| D21 Archival | ● | | ○ | ○ | ○ | ● | ○ | | | | ● |
| D22 Riso | ○ | ○ | | | ● | | ● | ● | ○ | | |

This matrix is my synthesis, built from the "suits / avoid" notes in Q1. It is not sourced data.

**4. Picking a divergent sketch set (3–6):**
- Define six token axes:
  - (a) type genre (serif / grotesk / mono / display-expressive / rounded / pixel)
  - (b) colour strategy (mono+signal / duotone or spot / full saturated / material-derived / dark+accent / semantic-only)
  - (c) layout model (asymmetric grid / single column / bento / poster stack / index or table / collage / window desktop)
  - (d) surface treatment (rules / hairline boxes / thick border + hard shadow / soft depth / glass / none)
  - (e) radius family (0 / small / large / pill / organic)
  - (f) motion signature (none / snap / slow fade / spring / axis-kinetic)
- Every pair of sketches must differ on **at least 3** of these axes. This operationalises dedalo's rule that "five shades of one look is no choice".
- Cover a temperature spread:
  - one **safe** sketch: the best-fit direction;
  - one **stretch** sketch: a different direction that also scores strongly;
  - one **hot** sketch: a ○-scored direction that passes the exclusions;
  - optionally one sketch built from "the product's own idea", the artefact only this product has.
- Keep a **project registry** (direction id, pairing id, palette strategy) across Inceptor-generated projects. Penalise reusing the last N pairings, to counter second-order convergence (Q3).

**5. Record the decision.** The spec (`docs/design/`) should store the chosen direction id, the pairing id and the token bundle (scale ratio, radius, border, shadow, density, motion). That makes centinela's spec check and later re-brands mechanical.

**6. Map to the agency process:**
- dedalo's HTML sketches play the role of **stylescapes**: original, composed, close to the end product.
- The optional reference list plays the role of the **moodboard**. References inform the sketches and are never copied.
- The approved spec is the **direction**.

### Gaps
- No primary agency methodology was found (e.g. Pentagram or Collins publishing their process). The stylescape sources are small studios' blog posts, and the mild/medium/hot spread is one studio's practice.
- No published, validated mapping from product attributes to visual styles was found. The fit matrix and exclusions are my synthesis from the NN/g usability guidance and the direction traits, and should be piloted on real Inceptor projects.
- Nothing was found on how to measure "divergence" between generated designs, beyond the token-axis heuristic proposed here.
