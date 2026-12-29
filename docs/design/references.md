# References

Where this scaffold looks for evidence and inspiration, what each source is good
for, and the terms under which we use it. The rules themselves live in
`docs/design/ux-ui-playbook.md`; this file says where they come from and how to
add a source.

Everything here was checked in December 2026. The research behind it is in the scaffold's repository,
[`docs/design/research/`](https://github.com/ArtemioPadilla/inceptor/tree/main/docs/design/research) (notes with every source, and reports in
Spanish): `ux-ui-diversity/`, and `glass-and-platforms/` for glass, Material and
Android, Apple's HIG and the major design systems. Prices, licences and links change: check a source again before you
rely on a number from it.

## 1. Policy: references inform; they are not traced

- **Take principles, structure and evidence.** A reference can teach a move (a two-colour palette with one saturated accent, a type-led hero, navigation grouped by job), a method (a scoring rubric, a flow list) or a finding (a number from a study).
- **Never copy another product's layout, illustrations, copy, logos or assets.** No fonts, code, 3D models or images taken from a reference site (shader code under a licence that allows it: section 7). A page that could be mistaken for the reference has gone too far.
- **No committed screenshots of other sites** unless the licence allows it, and none of the galleries below does. Link to the page instead. Never hotlink an image.
- **Galleries show a range of solutions; they are not something to clone.** What wins awards clusters around a few tropes. Copying "what wins" reproduces the convergence this project is trying to escape (`SLOP-13`).
- **Credit sources in specs.** A spec names the reference behind each decision it borrowed.
- **Record a visual reference as a design move card** in the spec, next to the direction it shaped:

  ```markdown
  - **Move:** two-colour palette, one saturated accent on near-black
  - **Seen at:** <link to the page, not an image>
  - **Why here:** <what in this product's brief makes it fit>
  - **Informs:** <direction or axis; rule IDs if any>
  ```

- **Link only, unless the licence says otherwise.** Section 3 lists what may be adapted. NN/g, Baymard, Laws of UX and the galleries are paraphrased and linked, never copied.
- **Persuasive patterns go through `docs/ETHICS.md`** before anyone adopts them, wherever they come from (UI-Patterns' persuasive groups, a competitor's pricing page).
- **Trend reports are a weak signal.** The 2025–26 trend pieces in the research are vendor and agency blogs; treat them as directional at most.

## 2. The sources the owner named

### gschema/awesome-ux

- **What it is.** A small awesome list: UX maturity models, research methods, templates, tools, blogs, books, cheat sheets. 23 commits; the last on 2 September 2020. Unmaintained ([repo](https://github.com/gschema/awesome-ux)).
- **Honestly useful.** A seed list of NN/g method articles that still resolve (the 10 heuristics, the research-methods cheat sheet), NN/g's six-stage UX maturity model, Tomer Sharon's Rainbow Spreadsheet (one shared table of observations by participant, a good output format for a heuristic review), and the UX Checklist project. About a quarter of its non-NN/g links are dead or redirect elsewhere.
- **Access and licence.** Free. CC0 1.0, by a waiver in the README; there is no separate LICENSE file ([README](https://raw.githubusercontent.com/gschema/awesome-ux/master/README.md)). The list may be copied; the articles it links stay under their own copyright.
- **Informs.** `HEU-*` and the severity scale; the finding-record format in the playbook.

### batoreh/awesome-ux

- **What it is.** An older, noisier list (53 commits, June 2016 to 14 October 2020): blogs, tools, design patterns, books, videos, flows, inspiration ([repo](https://github.com/batoreh/awesome-ux)).
- **Honestly useful.** Little beyond the classic books: Wroblewski's _Web Form Design_ and the free _Web Style Guide_ ([webstyleguide.com](http://webstyleguide.com/wsg3/index.html)). Its "Design Patterns" section is three mobile screenshot galleries from about 2014, and many inspiration and blog links are dead. Its "Flows" entry (UX Archive) shows the flow-library idea predates Page Flows.
- **Access and licence.** Free. The licence files contradict each other: `LICENSE` is CC0 1.0 and `license.md` is MIT, © 2016 Neto Guimarães ([LICENSE](https://raw.githubusercontent.com/batoreh/awesome-ux/master/LICENSE); [license.md](https://raw.githubusercontent.com/batoreh/awesome-ux/master/license.md)). Both permit copying; keep the MIT notice with any substantial part.
- **Informs.** `FORM-*` (through the book), little else.

### Awwwards (UI design category)

- **What it is.** An award gallery. Sites are scored Design 40%, Usability 30%, Creativity 20%, Content 10% by at least 18 jurors, with the three scores furthest from the average dropped. A separate Developer Award scores semantics and SEO, animations, accessibility, performance, responsive design and markup ([evaluation](https://www.awwwards.com/about-evaluation/)).
- **Honestly useful.** The rubric, for scoring sketches, and the developer dimensions as an engineering check. The worked example is a warning: the 2025 Site of the Year (Lando Norris, by OFF+BRAND.) scored 7.00 on accessibility, its lowest developer mark ([site page](https://www.awwwards.com/sites/lando-norris)), so accessibility is a gate, not a weight (`A11Y-1`). Its palette (one lime accent on near-black) is one of the clusters Anthropic now names as an AI tell (`SLOP-13`). The browse-by-colour and browse-by-typeface facets help find combinations that are less used ([by colour](https://www.awwwards.com/websites/%23e2de00/?page=5); [by typeface](https://www.awwwards.com/inspiration_search/Aeonik/)). Winners skew to marketing and promotional sites with WebGL and heavy motion, which this stack treats as an opt-in, expressive direction.
- **Access and licence.** Free to browse. The UI design category page itself could not be reached from the research sandbox, so its current listing was not read. Terms of service were not reviewed; showcased sites belong to third parties. Link only.
- **Informs.** `A11Y-1`, `SLOP-12`, `SLOP-13`; the sketch-scoring step of a design round.

### Page Flows

- **What it is.** A paid library of screen recordings of real product flows (onboarding, sign-in, checkout, search), annotated step by step and filterable by platform, industry and pattern ([Toolradar](https://toolradar.com/tools/pageflows); [review](https://geekvibesnation.com/pageflows-review-a-smarter-way-to-learn-ux-from-real-user-journeys/)).
- **Honestly useful.** The idea of an explicit list of flows designed on purpose, which became `FLOW-1`. Its annotated recordings help a human see how real products sequence a flow. An agent cannot use it: the site blocks automated access, and no API or MCP was found.
- **Access and licence.** Paid. Aggregators list about $8.25–13 per user per month and a 3- or 5-day trial; the figures disagree, and the site's own pricing page could not be read. Content is proprietary. Link only.
- **Informs.** `FLOW-1`. The flow list itself was compiled from open taxonomies (GOV.UK, UI-Patterns, Checklist Design), not from Page Flows.

### Peerlist

- **What it is.** A professional network for people in tech.
- **Honestly useful.** An example of calm, consumer-grade polish applied to a professional domain, positioned against a cluttered incumbent. Reviewers call the interface clean, modern and uncluttered, and "a better LinkedIn" for tech ([Product Hunt reviews](https://www.producthunt.com/posts/peerlist/reviews); [user write-up](https://peerlist.io/zaczuo/articles/5-reasons-why-we-love-peerlist)). Peerlist UI shots are on Dribbble ([Dribbble](https://dribbble.com/peerlist)). A useful briefing question follows: who is the clunky incumbent, and what does this product do with visibly less chrome?
- **Access and licence.** Free to view. The site returned 403 to the research sandbox, and the praise comes from search summaries of review pages that were not opened directly: treat the wording as unverified. Link only.
- **Informs.** Direction choice (the product profile in the `design-direction` skill).

### Lattice

- **What it is.** HR software for performance reviews, goals and engagement ([lattice.com](https://lattice.com/)).
- **Honestly useful.** Reviewers praise a clean, intuitive interface ([Software Advice](https://www.softwareadvice.com/hr/lattice-profile/)), but a G2 summary of 39 reviews reports "odd tab names" and navigation that confuses newcomers ([G2](https://www.g2.com/products/lattice-lattice)): label clarity beats visual polish (`COPY-5`, `LAW-8`). Its marketing site groups the menu by job to be done and offers interactive product tours in place of "book a demo".
- **Access and licence.** Free to view; vendor site and third-party reviews. Link only.
- **Informs.** `COPY-5`, `LAW-8`, `FLOW-9`.

### Also cited by the owner

- **The uxpeak video** "Top 5 Advanced UX/UI Design Tips and Tricks… Part 3" ([YouTube](https://www.youtube.com/watch?v=Xzh8xjimmp8)) is the origin of the three habits `STAGE-1`, `SRCH-1` and `INPUT-1`. Its transcript could not be read, so the playbook rests those rules on NN/g, Baymard and vendor evidence instead.
- **An r/UXDesign thread** asking for examples of excellent UI ([thread](https://www.reddit.com/r/UXDesign/comments/1iruah2/looking_for_examples_of_amazing_uiux_design_what/)) could not be retrieved; what its commenters said about Peerlist and Lattice is unknown.

## 3. Evidence sources

Usability and accessibility evidence, one line each.

- **NN/g** ([articles](https://www.nngroup.com/articles/ten-usability-heuristics/)): heuristics, severity, forms, search, inputs, onboarding, timing, motion. Copyright: paraphrase and link.
- **Baymard Institute** ([search articles](https://www.baymard.com/ecommerce-search/articles)): e-commerce usability with numbers (autocomplete, zero results, validation, checkout). Copyright; the detailed guidelines are behind Premium, so figures come from free articles.
- **Laws of UX** ([lawsofux.com](https://lawsofux.com/)): named psychology principles. CC BY-NC-ND 4.0 according to [its info page](https://lawsofux.com/info/), though the law pages read in the research showed no notice. No derivatives: name the law, paraphrase, link.
- **GOV.UK Design System** ([site](https://design-system.service.gov.uk/); [patterns](https://design-system.service.gov.uk/patterns/)): research-backed patterns for forms, errors, check answers and service pages. Content under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/), © Crown copyright; code MIT ([govuk-frontend](https://github.com/alphagov/govuk-frontend)). May be adapted with the attribution statement; never copy GOV.UK branding or the crown. Its patterns were validated on services people use rarely.
- **W3C WCAG 2.2** ([Understanding: target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)): the accessibility gate. Licence not reviewed; cite and link. WCAG 3's contrast method is still undecided ([W3C news](https://www.w3.org/WAI/news/2026-03-03/wcag3); [Roselli](https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html)).
- **axe-core rule list** ([rules](https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md)): what `npm run a11y` checks. Licence not reviewed.
- **USWDS** ([policies](https://designsystem.digital.gov/about/website-policies-notices/)): US federal design system. Public domain in the US and CC0 worldwide, with exceptions for fonts; read from mirrors, so check the package's own LICENSE first.
- **Atlassian Design** ([content](https://atlassian.design/foundations/content)): placeholders, error messages. Public in parts; licence not determined. Link only.
- **Polaris** ([redirect target](https://shopify.dev/docs/api/polaris)): Shopify's content guidance could not be retrieved at its old address. Not used.
- **Apple HIG, Maersk, eBay Playbook, SAP Fiori, Splunk, Elastic EUI**: corroboration for slider, stepper and button-label rules ([Apple](https://developer.apple.com/design/human-interface-guidelines/sliders); [Maersk](https://designsystem.maersk.com/updates/articles/2026-03-19-sliders/); [eBay](https://playbook.ebay.com/design-system/components/numeric-stepper); [SAP](https://www.sap.com/design-system/fiori-design-web/v1-84/ui-elements/step-input/usage); [Splunk](https://help.splunk.com/en/splunk-style-guide/ui-text-guidelines/button-labels); [Elastic](https://eui.elastic.co/pr_8099/new-docs/docs/guidelines/writing/examples)). Terms not reviewed; link only.

Pattern libraries:

- **UI-Patterns** ([site](https://ui-patterns.com/); [patterns](https://ui-patterns.com/patterns)): 170 UI and persuasive patterns, each with problem, use and examples. All rights reserved. Link only; persuasive patterns go through `docs/ETHICS.md`.
- **Checklist Design** ([llms.txt](https://www.checklist.design/llms.txt)): pre-ship checklists for website, web app, mobile and design-system parts, plus a Flows category; publishes an `llms.txt`, which suits agents. No licence found: link only.
- **The Component Gallery** ([site](https://component.gallery/)): 60 components across 95 design systems, with each component's alternative names. Useful for naming and for comparing three or more systems before building a non-standard component. No licence found: link only.

Colour, tokens and type (used by the design DNA):

- **W3C Design Tokens format** ([Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/)): a stable Community Group report, not a W3C Recommendation.
- **Material colour utilities** ([scheme source](https://github.com/material-foundation/material-color-utilities/blob/main/typescript/scheme/scheme_expressive.ts)): palette recipes and hue rotations. Apache 2.0.
- **Radix Colors** ([12-step scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)): contrast-driven scales by role. Licence not reviewed.
- **Fontsource** ([API](https://api.fontsource.org/v1/fonts)): the only font source this stack uses (`SLOP-4`); each family's licence is in the API metadata, nearly all OFL-1.1.

## 4. Galleries and flow libraries

For a human browsing during a design round. All are proprietary collections of
third-party work: link only, move cards only, no screenshots in the repo. None
of their terms of use were reviewed; treating them as link-only is a cautious
assumption, not a reading of their terms.

| Gallery                                           | What it is                                                         | Access (as found, December 2026)                                                                                                                                                                                                         |
| ------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Mobbin](https://mobbin.com/)                     | Over 600,000 searchable mobile and web app screenshots, plus flows | Free plan without Flows or search. Pro $10/month billed yearly, with Flows and an MCP server ([pricing](https://mobbin.com/pricing)), the only gallery found with an agent interface. A tracker lists $14/month, likely monthly billing. |
| [Refero](https://refero.design/)                  | Tens of thousands of web and iOS screenshots with search           | Pricing could not be read; a free tier is reported but unverified.                                                                                                                                                                       |
| [Godly](https://godly.website/)                   | Curated websites, interfaces, motion, branding                     | No paywall seen; sponsor and job links.                                                                                                                                                                                                  |
| [SaaS Landing Page](https://saaslandingpage.com/) | 860 landing pages, browsable by page type, stack and tag           | Free, with sponsored slots. Its "Popular fonts" list (Inter, Geist and others) is evidence of convergence (`SLOP-3`).                                                                                                                    |
| Land-book                                         | Landing-page gallery                                               | Free tier; Pro from $9/month ([Toolradar](https://toolradar.com/tools/land-book/pricing)). The site blocked the research sandbox.                                                                                                        |
| Lapa Ninja                                        | Landing-page gallery                                               | Paid tiers from $29 to $129/month per [Toolradar](https://toolradar.com/tools/lapa-ninja/pricing); unverified.                                                                                                                           |
| Awwwards                                          | Award gallery (section 2)                                          | Free to browse; facets by colour and typeface.                                                                                                                                                                                           |
| Page Flows                                        | Annotated flow recordings (section 2)                              | Paid; no agent access.                                                                                                                                                                                                                   |
| [Dribbble](https://dribbble.com/peerlist)         | Designers' shots, including Peerlist's                             | Free to view; shots are concepts, often not shipped UI. Authorship varies.                                                                                                                                                               |
| [Pttrns](http://pttrns.com/), Lovely UI           | Mobile pattern screenshots, about 2014                             | Live at the time of the research; possibly frozen archives.                                                                                                                                                                              |
| [UX Archive](http://uxarchive.com/)               | Early mobile flow library                                          | Returned 403.                                                                                                                                                                                                                            |
| Little Big Details, Abduzeedo                     | Micro-interaction and visual inspiration                           | Live; links are in the batoreh list.                                                                                                                                                                                                     |

## 5. AI-UI generation references

How other agents and skills fight generic output, and what we took. Each entry
says what may be reused.

- **Anthropic, "Improving frontend design through Skills"** ([blog](https://claude.com/blog/improving-frontend-design-through-skills), November 2025): names "distributional convergence", the reason unguided models land on the same fonts, purple gradients and layouts, and lists the defaults behind `SLOP-2` and `SLOP-3`. Link only.
- **Anthropic `frontend-design` skill** ([SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md); [history](https://github.com/anthropics/skills/commits/main/skills/frontend-design)): Apache 2.0. Ground the design in the subject, write a token plan, test it against a similar prompt, spend boldness in one place, critique with screenshots. Its version history is the best evidence that ban-lists create second-order defaults: the cream, serif and terracotta look it named in June 2026 grew out of its own December 2025 advice. Source of `SLOP-9`, `SLOP-11` to `SLOP-13`, `MOTION-3`, `COPY-1`, `COPY-4`, `COPY-5`. Ideas adapted with attribution.
- **Anthropic cookbook, prompting for frontend aesthetics** ([notebook](https://github.com/anthropics/claude-cookbooks/blob/main/coding/prompting_for_frontend_aesthetics.ipynb)): MIT. Guide one dimension at a time, name inspirations, name defaults. Its "startup" fonts (Clash Display, Satoshi, Cabinet Grotesk) are not on Fontsource, so they are out for us.
- **Claude Code best practices** ([docs](https://code.claude.com/docs/en/best-practices)): a browser screenshot next to the mockup as a pass or fail check; ask for evidence. The basis of `design:review`'s screenshots. Link only.
- **Google DESIGN.md** ([repo](https://github.com/google-labs-code/design.md); [announcement](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/)): Apache 2.0, version "alpha". YAML tokens plus ten ordered prose sections, with a CLI that lints contrast, diffs and exports a Tailwind v4 `@theme`. It makes a project consistent, not different from other projects: diversity still comes from the design round.
- **impeccable** ([repo](https://github.com/pbakaus/impeccable); [craft floor](https://github.com/pbakaus/impeccable/blob/main/.claude/skills/impeccable/reference/craft-floor.md)): Apache 2.0, derived from Anthropic's skill. A 62-rule deterministic slop detector, surface modes (persuade, operate, read, experience), a mandatory random roll before any direction, and a craft floor with explicit refusals. The model for `design:slop` and several `SLOP-*` rules. Ideas adapted with attribution.
- **taste-skill** ([repo](https://github.com/Leonxlnx/taste-skill)): MIT, version 2.5.1 when checked (2026-12). Deals palette, type and hero layout from libraries per business kind, then gates the build on a multi-width render. Its fonts come from Google Fonts, which conflicts with self-hosting. What we took: the idea behind the `taste` tier of `design:slop` (opinion that informs and never fails) and the 320 px check in `design:review`. Ideas only.
- **Emil Kowalski's skills** ([repo](https://github.com/emilkowalski/skills)): MIT, 21 skills when checked (2026-12), from the author of Sonner and Vaul. Animation by frequency, duration ranges per role, strong ease-out and drawer curves, scaling from the trigger and never from zero, interruptible transitions, hover gated to devices that hover, short staggers, and a review order (delete, shorten, ease, origin, interrupt, cheap properties, shorter exits, polish). Its `apple-design` and `gestures` skills (read 2026-12-24) gave `MOTION-11`; not taken: the system font as default, animated blur and hand-set glass opacity, which our rules forbid. Source of `MOTION-6` to `MOTION-11`, the role tokens of the design DNA, the `design:slop` motion rules and momo's motion pass. Paraphrased with attribution.
- **ui-ux-pro-max** ([repo](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)): MIT. Large CSV catalogues searched by product type. Useful: its palette columns mapped to shadcn roles and its pre-delivery checklist. Caution: the same industry always gets the same look, and many pairings are the default faces with Google Fonts imports.
- **Vercel Web Interface Guidelines** ([repo](https://github.com/vercel-labs/web-interface-guidelines); [agent skill](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md)): MIT. Mechanical craft rules (targets, inputs, loading, focus, transitions, shadows, radii). Copyable with the MIT notice; the playbook paraphrases.
- **Rauno Freiberg, interfaces** ([repo](https://github.com/raunofreiberg/interfaces)): interaction, motion and typography details. No licence found: paraphrase only.
- **shadcn agent skill** ([SKILL.md](https://github.com/shadcn-ui/ui/blob/main/skills/shadcn/SKILL.md); [styles](https://github.com/shadcn-ui/ui/blob/main/skills/shadcn/design-system.md)): MIT. Semantic colours only, titles on every dialog, and component styles that change geometry and density, not only colour.
- **tweakcn** ([repo](https://github.com/jnsahaj/tweakcn)): Apache 2.0. About 42 named shadcn theme presets. A possible seed for palettes, minus the presets that mimic brands.
- **awesome-design-md** ([repo](https://github.com/VoltAgent/awesome-design-md)): DESIGN.md files extracted from real brands. The repo is MIT, but individual files carry their own licence ([getdesign.md](https://getdesign.md/license), not reviewed). A format example only: copying a famous brand's file is a trade-dress risk and a convergence risk. The same goes for [vercel.com/design.md](https://vercel.com/design.md), Vercel's own brand guide.
- **OneRedOak design-review agent** ([agent](https://raw.githubusercontent.com/OneRedOak/claude-code-workflows/main/design-review/design-review-agent.md)): a public design-review sub-agent with phases and checks. Licence not stated: link only.
- **Chrome DevTools MCP** ([repo](https://github.com/ChromeDevTools/chrome-devtools-mcp)) and **Playwright MCP** ([repo](https://github.com/microsoft/playwright-mcp)): browser tools for screenshots and traces. DevTools MCP is Apache 2.0 and may send trace URLs to the CrUX API unless disabled. Playwright MCP is Apache 2.0 and drives a browser through its accessibility tree. This repo's `design:review` uses Playwright directly, with no network; neither server is added to `.mcp.json`. How to use them for an interactive check: `docs/design/playwright-agents.md`.
- **Motion** ([motiondivision/motion](https://github.com/motiondivision/motion)): MIT, the `motion` package the islands use (`motion/react`). Checked 2026-12 at 15.0.3; the scaffold stays on 12.x. Version 15 puts `inert` on elements leaving through `AnimatePresence`, re-renders faster and adds overdamped springs (negative `bounce`). But its new animation engine (WAAPI and multi-value animations) adds about 11 kB gzip to the smallest import we use (`LazyMotion`, `domAnimation`, `m`, `AnimatePresence`: 29 → 40 kB). Most generated projects animate with CSS and the DNA's tokens, so that is cost without a feature we need. Revisit when a project needs `layout` or `drag`, which v15 loads on demand. One change was taken now: v15 renders a mounting `opacity: 0` as `0.001`, so `design:review`'s `motion-hidden` counts any effective opacity under 1 % as hidden (`MOTION-4`).
- **Playwright CLI** ([repo](https://github.com/microsoft/playwright-cli)): Apache 2.0. The same browser control as the MCP server, as shell commands an agent runs, which keeps page snapshots out of the conversation until asked for. Preferred over the MCP server for coding agents. Tool, not text.
- **Figma MCP** ([docs](https://developers.figma.com/docs/figma-mcp-server/)): reads and writes Figma; needs a seat. At most an optional surface for a human to compare rendered directions.
- **v0's system prompt**: known only from leaked mirrors; unverified and unlicensed. Not used.

Research on generation and critique (figures cited in the playbook):

- Boussioux, Zhao and Cho, "One Tool, One Taste?" ([arXiv 2609.38183](https://arxiv.org/abs/2609.38183)): 88% of 73 Lovable-built sites fell into six visual clusters, though the assignment rewarded originality, and builders did not notice.
- Shin et al., "Interrogating Design Homogenization in Web Vibe Coding" ([arXiv 2603.13036](https://arxiv.org/abs/2603.13036)): CC BY 4.0. A position paper proposing "productive friction"; no intervention tested.
- Duan et al., CHI 2024 ([arXiv 2403.13139](https://arxiv.org/html/2403.13139)); UICrit ([arXiv 2407.08850](https://arxiv.org/abs/2407.08850)); UIClip ([arXiv 2404.12500](https://arxiv.org/html/2404.12500)); WiserUI-Bench ([arXiv 2505.05026](https://arxiv.org/html/2505.05026v5)); Luera et al. ([arXiv 2510.08783](https://arxiv.org/html/2510.08783v1)): the limits of model critique of UIs, and why `momo` is advisory.
- A "Design Theater" benchmark of homogenisation across generative UI tools surfaced in search but could not be read; do not cite it.

## 6. How to add a reference

1. **Say what it is**: evidence (a finding, a number, a method), a pattern source, a gallery, or a tool. Put it in that section.
2. **Link the canonical page.** No image links, no committed screenshots, no URL shorteners. Open the link and check it resolves; about a quarter of the awesome-ux links had rotted.
3. **Write one line in your own words** on what it is honestly good for, and which rule IDs or directions it informs. No pasted passages.
4. **Record the licence or terms as read**, or write "not reviewed: link only". Do not guess a licence from a site's look.
5. **Mark weak evidence**: vendor, opinion, search summary only, unverified. The playbook's Nuance lines depend on it.
6. **Date it** in the commit or the line ("checked 2027-03"). Re-check numbers and prices before relying on them.
7. **A visual reference for one project** goes in that project's spec as a design move card (section 1), not here. A persuasive pattern also goes through `docs/ETHICS.md`.
8. **If it changes a rule**, update the rule in the playbook and cite the source there.

## 7. Third-party shader code: licence first, then credit

A shader (GLSL, WGSL, TSL) found on a site, in a repository or in a post is
somebody's code. Copy or adapt one only after all of this:

1. **Read its licence where the code is** (file header, repository `LICENSE`, the
   author's page). No stated licence means no right to copy it. A non-commercial
   (NC) term rules it out for a template or a product that may be sold; a
   share-alike (SA) term binds your version too, so a human decides. Shadertoy
   shaders are CC BY-NC-SA 3.0 unless the author says otherwise (from memory:
   the terms page refused our check, so read it before you rely on this).
2. **Put the credit at the top of the file that holds the shader**, with `/*!`
   so a minifier keeps it:

   ```ts
   /*!
    * <title> by <author>
    * Source: <link to the original>   Retrieved: <date>
    * Licence: <name> <link>
    * Copyright (c) <year> <holder> (and the licence text, when it asks for it)
    * Changes: <what you changed>
    */
   ```

3. **Credit every author.** A noise function or a palette pasted inside the
   shader has its own author and licence.
4. **Ship the notice.** A licence that travels with copies (MIT, BSD, Apache,
   CC BY) applies to the built site: check the credit survives the build, or
   list it on a credits page. Name it in the spec too.

Writing your own shader from the description of a technique is not copying.
Translating or retuning somebody's lines is: credit it as above.

