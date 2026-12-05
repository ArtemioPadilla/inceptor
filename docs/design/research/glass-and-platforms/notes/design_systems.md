# Major design systems beyond Apple HIG and Material: directions, tokens and evidence-based rules for Inceptor (state as of 2026-12-04)

Method note (applies to every section): token values were read from primary sources on 2026-12-04, either from the systems' GitHub source files (raw.githubusercontent.com) or from the current published npm packages, unpacked and read as text, not executed. npm versions and their last-modified dates were taken from the npm registry the same day. Docs pages were fetched the same day. Search-engine summaries and blog posts are marked **[secondary]**. Contrast ratios marked **[computed]** are my own WCAG 2.x relative-luminance calculations from the published hex values, not claims the systems make.

---

## 1. Microsoft Fluent 2 (web + Windows 11)

### Takeaway
Fluent 2's signature is a two-tier radius (4 px controls, 8 px overlays) and a two-layer shadow (a sharp "key" shadow plus a soft "ambient" one) on a 2/4/8 spacing ramp. Motion runs 50 to 500 ms on named decelerate/accelerate curves, the ramp is dense (14/20 body) and the typeface is Segoe. The code and tokens are MIT. The Segoe fonts are proprietary and cannot be shipped, so the font is the part a clone would need and the part Inceptor cannot legally copy.

### Cited Findings
- **Principles (2026-12):** "Natural on every platform", "Built for focus" ("Less visual clutter and noise keeps people centered, calm, and confident"), "One for all, all for one", "Unmistakably Microsoft". The principles page cites no research methods or findings; it says only that they are "grounded in our deep understanding of how customers navigate the world." — [Fluent 2 design principles](https://fluent2.microsoft.design/design-principles)
- **Licence:** the `microsoft/fluentui` repo is MIT ("Copyright (c) Microsoft Corporation"). `@fluentui/react-components` is v9.75.3, MIT, npm-modified 2026-12-04, and `@fluentui/react-icons` is MIT (v2.0.347). — [fluentui LICENSE](https://github.com/microsoft/fluentui/blob/master/LICENSE); [npm @fluentui/react-components](https://www.npmjs.com/package/@fluentui/react-components); [npm @fluentui/react-icons](https://www.npmjs.com/package/@fluentui/react-icons)
- **Typeface:** the web ramp uses Segoe UI, Windows uses Segoe UI Variable, and macOS/iOS use SF Pro, Android Roboto. — [Fluent 2 typography](https://fluent2.microsoft.design/typography). Segoe UI is "© 2018 Microsoft Corporation. All Rights Reserved". Download: "N/A – Exclusively included with Microsoft products and services". Redistribution goes through a commercial licence (fonts.com). — [Microsoft Learn: Segoe UI](https://learn.microsoft.com/en-us/typography/font-list/segoe-ui) (page dated 2025-07-25)
- **Token font stacks (source):** `fontFamilyBase: 'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif`; `fontFamilyMonospace: Consolas, 'Courier New'…`; `fontFamilyNumeric: Bahnschrift, 'Segoe UI'…`. Weights are 400/500/600/700. — [fluentui tokens fonts.ts](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/global/fonts.ts)
- **Web type ramp (size/line-height):** Caption 2 10/14, Caption 1 12/16, Body 1 14/20, Subtitle 2 16/22 (semibold), Subtitle 1 20/26, Title 3 24/32, Title 2 28/36, Title 1 32/40, Large Title 40/52, Display 68/92. Headings are Semibold. Guidance: "Don't use all caps… it's difficult to read", sentence case. Contrast: 4.5:1 for text, 3:1 for large text (18.5 px bold or 24 px regular). — [Fluent 2 typography](https://fluent2.microsoft.design/typography). The source tokens agree: fontSizeBase100–600 = 10/12/14/16/20/24, Hero700–1000 = 28/32/40/68; line heights 14/16/20/22/28/32/36/40/52/92. — [fonts.ts](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/global/fonts.ts)
- **Radius tokens (master, 2026-12):** None 0, Small 2px, Medium 4px, Large 6px, XLarge 8px, 2XLarge 12px, 3XLarge 16px, 4XLarge 24px, 5XLarge 32px, 6XLarge 40px, Circular 10000px. — [borderRadius.ts](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/global/borderRadius.ts)
- **Windows 11 geometry:** 8px for top-level containers (windows, flyouts, dialogs); 4px for in-page elements (Button, CheckBox, ComboBox, TextBox, ListView, and bars such as ProgressBar/Slider); ToolTip 4px "due to its small size". Edges are 0px where straight edges meet, and on snapped or maximised windows. Globals are `ControlCornerRadius` (4px) and `OverlayCornerRadius` (8px). Nested parts that touch (the two halves of a SplitButton) are not rounded. — [Microsoft Learn: Geometry in Windows 11](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/geometry) (updated 2026-02-19)
- **Spacing tokens:** none 0, xxs 2, xs 4, sNudge 6, s 8, mNudge 10, m 12, l 16, xl 20, xxl 24, xxxl 32 (px), split into horizontal and vertical sets. — [spacings.ts](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/global/spacings.ts)
- **Stroke widths:** Thin 1, Thick 2, Thicker 3, Thickest 4 px. — [strokeWidths.ts](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/global/strokeWidths.ts)
- **Elevation, source formula:** `shadow2 = 0 0 2px ambient, 0 1px 2px key`; shadow4 `0 0 2px, 0 2px 4px`; shadow8 `0 0 2px, 0 4px 8px`; shadow16 `0 0 2px, 0 8px 16px`; shadow28 `0 0 8px, 0 14px 28px`; shadow64 `0 0 8px, 0 32px 64px`. Each level has a separate `…Brand` variant. — [shadows.ts](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/utils/shadows.ts)
- **Elevation guidance:** the ramp is 2/4/8/16 (low) and 28/64 (high), with "shadow 2 has 2 pixel blur and shadow 64 has 64 pixel blur". Key shadows are "sharp, directional… to define the edges" and ambient ones are "soft, diffused… to imply distance". Light-mode low ramp is 14% opacity; dark-mode key shadows go up to 28%. On Windows, strokes replace key shadows. Coloured surfaces scale opacity by luminosity (`Round(42 − 0.116 × luminosity)`) and use the brand shadow tokens. — [Fluent 2 elevation](https://fluent2.microsoft.design/elevation)
- **Motion durations:** UltraFast 50, Faster 100, Fast 150, Normal 200, Gentle 250, Slow 300, Slower 400, UltraSlow 500 ms. — [durations.ts](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/global/durations.ts)
- **Motion curves:** AccelerateMax `cubic-bezier(0.9,0.1,1,0.2)`, AccelerateMid `(1,0,1,1)`, AccelerateMin `(0.8,0,0.78,1)`, DecelerateMax `(0.1,0.9,0.2,1)`, DecelerateMid `(0,0,0,1)`, DecelerateMin `(0.33,0,0.1,1)`, EasyEaseMax `(0.8,0,0.2,1)`, EasyEase `(0.33,0,0.67,1)`, Linear. — [curves.ts](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/global/curves.ts)
- **Colour and focus:** light-theme `colorBrandBackground` #0078d4, `colorNeutralForeground1` #242424, `colorNeutralBackground1` #ffffff. The focus ring pairs `colorStrokeFocus1` white with `colorStrokeFocus2` black, a double ring. — [alias/lightColor.ts](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/alias/lightColor.ts). **[computed]** #0078d4 on white = 4.53:1, which passes AA for text by a hair.
- **Materials (Windows, brief):** Acrylic is "a semi-transparent material that replicates the effect of frosted glass" and is used "only for transient, light-dismiss surfaces such as flyouts and context menus". Mica is "opaque… subtly tinted with the user's desktop background color" and signals window focus (active/inactive). Smoke dims what is behind a modal and is "always translucent black". — [Microsoft Learn: Materials](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/materials) (ms.date 2024-09-16)
- **Token format:** TypeScript objects (`*.ts`), not DTCG JSON. — [fluentui packages/tokens](https://github.com/microsoft/fluentui/tree/master/packages/tokens/src/global)

### Inferences
- Rules Inceptor can borrow, all MIT: (a) **two-tier radius by role**, with controls at one value and overlays at the next step up, never rounding inner edges that touch; (b) the **key + ambient two-layer shadow formula** (blur = n, y = n/2, with a fixed 2px ambient), stronger in dark mode; (c) **acrylic only on transient, light-dismiss surfaces**, a rule that also suits the glass research in this folder; (d) **decelerate on enter, accelerate on exit**.
- Fluent's look rests on Segoe and #0078d4. An Inceptor "calm workspace" direction can take the geometry and the elevation logic with a different OFL grotesk and hue and not read as Microsoft.
- Body text is 14/20. That density suits tools, not marketing pages.

### Gaps
- Fluent 2's own "Shapes" and "Motion" pages were not fetched. Usage guidance per duration token, such as which one to use for a dialog, comes from the token names only.
- Fluent 2 states no minimum target size or focus-ring width on the pages read. Values from the Fluent UI React v9 component source (for example the 32px default button height) were not verified.

---

## 2. IBM Carbon (v11)

### Takeaway
Carbon is the most fully specified "enterprise productive" system. It rests on an 8px mini-unit 2x grid, IBM Plex (OFL), an additive type scale (12, 14, 16, 18, 20, 24, 28, 32, 36, 42…), square corners by default in v11, layering by fill steps rather than shadows, and a named productive/expressive split for both type and motion. The code is Apache-2.0, and Carbon's colour and theme tokens now ship in DTCG 2025.10 format with a resolver file.

### Cited Findings
- **Licence:** code is Apache-2.0 ([carbon LICENSE](https://github.com/carbon-design-system/carbon/blob/main/LICENSE)). `@carbon/react` 1.122.1, `@carbon/themes` 11.87.0, `@carbon/motion` 11.58.0 and `@carbon/layout` 11.64.0 are all Apache-2.0 and all npm-modified 2026-12-02/03 ([npm @carbon/react](https://www.npmjs.com/package/@carbon/react); [npm @carbon/themes](https://www.npmjs.com/package/@carbon/themes)). IBM Plex is SIL OFL 1.1 "with Reserved Font Name 'Plex'" ([IBM/plex LICENSE.txt](https://github.com/IBM/plex/blob/master/LICENSE.txt)).
- **2x Grid:** "The basic unit of 2x Grid geometry is the 8-pixel square mini unit." Breakpoints are Small 320 (4 columns, 0 margin), Medium 672 (8 columns, 16), Large 1056 (16 columns, 16), X-Large 1312 (16 columns, 16) and Max 1584 (16 columns, 24). Padding is 16px, for "a total gutter of 32 pixels". — [Carbon 2x Grid](https://carbondesignsystem.com/elements/2x-grid/overview/)
- **Spacing scale:** 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 160 px ($spacing-01…13), "multiples of two, four, and eight". — [Carbon spacing](https://carbondesignsystem.com/elements/spacing/overview/). The source defines `miniUnit = 8` and `baseFontSize = 16`, plus fluid spacing 0 / 2vw / 5vw / 10vw. — [@carbon/layout source](https://github.com/carbon-design-system/carbon/blob/main/packages/layout/src/index.ts); [npm @carbon/layout](https://www.npmjs.com/package/@carbon/layout)
- **Component sizes (density):** xs 1.5rem (24px), sm 2rem (32), md 2.5rem (40), lg 3rem (48), xl 4rem (64), 2xl 5rem (80). — [npm @carbon/layout 11.64.0](https://www.npmjs.com/package/@carbon/layout) (es/index.js and scss)
- **Radius:** `@carbon/layout` now exports `$border-radius-00` 0px, `-02` 0.125rem, `-04` 0.25rem, `-08` 0.5rem, `-16` 1rem, `-24` 1.5rem and `-max` 999999px. In v11 the button styles apply radius-00 under a feature flag `enable-v12-release`, which is `enabled: false` (2026-12). — [npm @carbon/layout](https://www.npmjs.com/package/@carbon/layout); [feature-flags.yml](https://github.com/carbon-design-system/carbon/blob/main/packages/feature-flags/feature-flags.yml); [button scss](https://github.com/carbon-design-system/carbon/blob/main/packages/styles/scss/components/button/_button.scss)
- **Type:** the families are `'IBM Plex Sans', system-ui…`, `'IBM Plex Mono'…`, `'IBM Plex Serif'…`, plus Sans Condensed and Hebrew. — [fontFamily.ts](https://github.com/carbon-design-system/carbon/blob/main/packages/type/src/fontFamily.ts). The scale is generated by `getTypeSize(step) = prev + floor((step−2)/4 + 1) × 2`, which gives 12, 14, 16, 18, 20, 24, 28, 32, 36, 42, 48, 54, 60, 68, 76, 84, 92, 102, 112, 122… — [scale.ts](https://github.com/carbon-design-system/carbon/blob/main/packages/type/src/scale.ts)
- **Type tokens (examples):** label-01 / helper-text-01 12px, lh 1.33333, letter-spacing 0.32px. heading-01 14px semibold, lh 1.42857, ls 0.16px. heading-02 16px semibold, lh 1.5. productive-heading-07 54px light, lh 1.199. expressive-heading-05 32px regular, rising to 36px light at md. display-04 42px light, rising to 68px at md. expressive-paragraph-01 24px light, rising to 28 at lg and 32 at max. — [styles.ts](https://github.com/carbon-design-system/carbon/blob/main/packages/type/src/styles.ts). Carbon's signature is **light (300) weight at display sizes** with semibold small headings.
- **Motion:** "Productive motion creates a sense of efficiency and responsiveness, while remaining subtle"; "Expressive motion delivers enthusiastic, vibrant, and highly visible movement… occasionally". Durations: fast-01 70ms (button, toggle), fast-02 110ms (fade), moderate-01 150ms, moderate-02 240ms (expansion, toast), slow-01 400ms, slow-02 700ms (background dimming). Easing (productive / expressive): standard `(0.2,0,0.38,0.9)` / `(0.4,0.14,0.3,1)`; entrance `(0,0,0.38,0.9)` / `(0,0,0.3,1)`; exit `(0.2,0,1,0.9)` / `(0.4,0.14,1,1)`. Guidance: "Always provide alternatives for interface state transitions." The page's own checklist says micro-interactions should take 90–120 ms, which is inconsistent with the 70ms fast-01 token. — [Carbon motion](https://carbondesignsystem.com/elements/motion/overview/); [motion tokens.ts](https://github.com/carbon-design-system/carbon/blob/main/packages/motion/src/tokens.ts)
- **Themes:** White (default), Gray 10, Gray 90 and Gray 100 ([Carbon themes](https://carbondesignsystem.com/elements/themes/overview/)). From the DTCG theme files in @carbon/themes 11.87.0:

  | Theme | background | layer-01 | interactive | focus | border-subtle-01 |
  |---|---|---|---|---|---|
  | White | white | gray-10 | blue-60 | blue-60 | gray-30 |
  | G10 | gray-10 | white | blue-60 | blue-60 | gray-20 |
  | G90 | gray-90 | gray-80 | blue-50 | white | gray-60 |
  | G100 | gray-100 | gray-90 | blue-50 | white | gray-70 |

  Text-primary is gray-100 on the light themes and gray-10 on the dark ones. — [npm @carbon/themes](https://www.npmjs.com/package/@carbon/themes) (tokens/themes/*). The palette hexes are white #ffffff, gray-10 #f4f4f4, gray-90 #262626, gray-100 #161616, blue-60 #0f62fe and blue-50 #4589ff. — [colors.tokens.json](https://github.com/carbon-design-system/carbon/blob/main/packages/colors/tokens/colors.tokens.json). **[computed]** blue-60 on white = 5.00:1; blue-50 on gray-100 = 5.41:1.
- **Token format:** `colors.tokens.json` declares `"$schema": "https://www.designtokens.org/schemas/2025.10/format.json"` and is described as "the source of truth for @carbon/colors". `themes.resolver.json` is a "DTCG resolver document" (schema 2025.10/resolver.json) with a `theme` modifier that selects one of the four themes. The package is built through Style Dictionary. — [colors.tokens.json](https://github.com/carbon-design-system/carbon/blob/main/packages/colors/tokens/colors.tokens.json); [npm @carbon/themes](https://www.npmjs.com/package/@carbon/themes)
- **Accessibility:** "Carbon components follow the IBM Accessibility Checklist which is based on WCAG AA, Section 508, and European standards". Colour themes "strive to comply with the WCAG 2.1 AA guidelines for contrast". The page does not mention WCAG 2.2 and gives no testing method (last updated 2026-09-25). — [Carbon accessibility overview](https://carbondesignsystem.com/guidelines/accessibility/overview/)

### Inferences
- Carbon's **productive/expressive split** is the most reusable concept here. One direction can carry two modes: tight, light-touch type and motion for task screens, and larger, lighter-weight type with slower expressive curves for marketing or hero moments.
- **Layering by fill steps** gives depth without shadows: background → layer-01 → layer-02, alternating gray-10 and white in light themes and stepping gray-90 → gray-80 in dark. It maps onto Inceptor's `depth: flat` axis, and it is safer for dark-mode contrast than shadows are.
- Clone risk: IBM Plex Sans with #0f62fe, square buttons, 16 columns, light-weight 42/68 display type and 1px bottom-border inputs is unmistakably IBM. The scaffold already has a `plex` pairing, so an "enterprise productive" direction should block the Plex + blue-60 + square combination and use, for example, a different grotesk or a non-blue signal hue.

### Gaps
- What the v12 visual changes are (whether radius becomes non-zero by default) is unknown. Only the existence of the flag and the radius tokens was verified.
- The density guidance that maps component sizes to contexts (when xs or sm, when md) was not fetched.

---

## 3. Shopify Polaris (React → Polaris web components / "Polaris unified")

### Takeaway
Polaris React is archived. Since 2025 Polaris has been a set of web components served from Shopify's CDN for Shopify surfaces only. Its tokens (Inter, a 4px space scale, "bevel" inset shadows on buttons, near-black #303030 primary fills) are visually distinctive. The licence is MIT-like but restricted to apps that integrate with Shopify, and it explicitly requires stand-alone apps to be "dissimilar and visually distinct" from Shopify. Polaris is a content-guideline source, not a token source.

### Cited Findings
- **Timeline:** on 2025-05-21 Shopify announced Polaris as "a unified UI toolkit that works seamlessly across all Shopify surfaces including Admin, Checkout, and Customer Accounts", built on web components that work "with any framework—or none at all". On App Home, components "load directly from Shopify's CDN", so apps inherit design changes automatically. — [shopify.dev: Polaris unified and for the web](https://shopify.dev/changelog/blog/polaris-unified-and-for-the-web)
- **Polaris React archived:** the repo README says "Polaris React (⚠️ Archived)… This repository is archived and unmaintained… The Shopify Polaris React library is deprecated… On October 1, 2025, we released our Polaris Web Components". — [Shopify/polaris README](https://github.com/Shopify/polaris/blob/main/README.md). polaris.shopify.com now 301-redirects to shopify.dev/docs/api/polaris, which describes Polaris as "Shopify's unified UI framework built on web components" for App Home, Admin, Checkout, Customer account and POS extensions, plus Analytics. — [shopify.dev/docs/api/polaris](https://shopify.dev/docs/api/polaris)
- **Licence (restrictive):** "The rights granted above may only be exercised to develop and distribute applications that integrate or interoperate with Shopify software or services, and in the case of external, stand-alone applications that do not embed directly inside Shopify… applications that are dissimilar and visually distinct from Shopify products and services… as determined by Shopify in its sole discretion." — [Shopify/polaris LICENSE.md](https://github.com/Shopify/polaris/blob/main/LICENSE.md). `@shopify/polaris-tokens` 9.4.2 and `@shopify/polaris-icons` 9.3.1 say "SEE LICENSE IN LICENSE.md". — [npm @shopify/polaris-tokens](https://www.npmjs.com/package/@shopify/polaris-tokens)
- **Tokens (from polaris-tokens 9.4.2 dist/css/styles.css, npm-modified 2026-11-18):**
  - Font: `'Inter', -apple-system, BlinkMacSystemFont, 'San Francisco', 'Segoe UI', Roboto…`; mono `ui-monospace, SFMono-Regular…`.
  - Font sizes 11, 12, 13, 14, 16, 18, 20, 22, 24, 30, 32, 36, 40 px (font-size-275 … 1000).
  - Space 1, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 112, 128 px (space-025 … 3200).
  - Radius 2, 4, 6, 8, 12, 16, 20, 30 px, plus full.
  - Motion durations 0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500 and 5000 ms. Easings: ease `(0.25,0.1,0.25,1)`, ease-in `(0.42,0,1,1)`, ease-out `(0.19,0.91,0.38,1)`, ease-in-out `(0.42,0,0.58,1)`.
  - Shadows 100–600, e.g. shadow-300 `0 4px 6px -2px rgba(26,26,26,0.20)`. Named **bevel** shadows are stacks of 1px inset highlights and lowlights, e.g. `shadow-button-primary-hover` uses `rgba(255,255,255,0.24) inset… #000 inset`.
  - Colours: bg #f1f1f1 / surface #ffffff in light; brand fill rgba(48,48,48) (#303030), i.e. a near-black primary button; focus border #005bd3.
  
  — [npm @shopify/polaris-tokens](https://www.npmjs.com/package/@shopify/polaris-tokens). **[computed]** white on #303030 = 13.2:1; #005bd3 on white = 6.11:1.
- **Content guidelines:** "Shopify merchants are located all over the world, have varying levels of literacy, and might not speak English as their first language"; "Use headings, bullets, and short sentences"; "Write in sentence case (capitalize the first word and proper nouns only)" for headings, buttons and card titles; "Use business casual language. Be plain-spoken, not pretentious or overly playful." — **[secondary: search-tool summary of]** [shopify.dev app design: content](https://shopify.dev/docs/apps/design/content), [grammar and mechanics](https://shopify.dev/docs/apps/design/content/grammar-and-mechanics), [voice and tone](https://shopify.dev/docs/apps/design/content/voice-and-tone)

### Inferences
- **Do not borrow Polaris token values or components** for Inceptor-generated projects. The licence covers only Shopify-integrated apps and contractually requires visual distinctness. Content rules (sentence case, plain-spoken, scannable) are generic and convergent with GOV.UK and Fluent, so cite them as convergent practice, not as Polaris property.
- The "tactile bevel" idea (inset 1px highlight and lowlight on buttons, near-black primary) is a recognisable 2023–2025 Polaris signature. A generic "tactile" depth option is possible, but Inter + #303030 + bevel + 8–12px radius would read as Shopify admin.

### Gaps
- The shopify.dev content pages were seen only through search summaries, not fetched in full.
- Whether the new web-component Polaris publishes its tokens separately, and in which format, is not documented on the pages read.

---

## 4. GitHub Primer (Primer Primitives)

### Takeaway
Primer Primitives is MIT and already DTCG-style (`$value` in JSON5). Its useful assets are a functional **control-size system** (24, 28, 32, 40, 48 px controls with condensed, normal and spacious inline padding, and pointer-aware minimum targets of 16px fine / 44px coarse), a small radius set (3, 6, 12, full; default 6) and a short motion vocabulary (micro 100, short 200, medium 300, long 500 ms). The accessibility guidance is concrete: 4.5:1 text, 3:1 for borders and functional icons, high-contrast and colour-vision themes.

### Cited Findings
- **Licence and version:** MIT, "Copyright (c) 2018 GitHub Inc." for primitives; `@primer/primitives` 11.10.0 (npm-modified 2026-12-03); `@primer/react` 38.48.0 MIT; `@primer/css` 22.3.3 MIT. — [primer/primitives LICENSE](https://github.com/primer/primitives/blob/main/LICENSE); [npm @primer/primitives](https://www.npmjs.com/package/@primer/primitives)
- **Format:** tokens are JSON5 with `$value`, `$type` and references such as `{base.size.16}`, which is the DTCG syntax. — [radius.json5](https://github.com/primer/primitives/blob/main/src/tokens/functional/size/radius.json5)
- **Radius:** small 3px, medium 6px, large 12px, full 9999px, default = medium. — [radius.json5](https://github.com/primer/primitives/blob/main/src/tokens/functional/size/radius.json5)
- **Border widths:** thin 1px (default), thick 2px, thicker 4px. — [border.json5](https://github.com/primer/primitives/blob/main/src/tokens/functional/size/border.json5)
- **Base size scale:** 2, 4, 6, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 64, 80, 96, 112, 128 px, plus negatives. — [base/size/size.json5](https://github.com/primer/primitives/blob/main/src/tokens/base/size/size.json5)
- **Controls:** `control.minTarget.fine` = 16px and `.coarse` = 44px. Sizes: xsmall 24 (inline padding condensed 4 / normal 8 / spacious 12), small 28, medium 32, large 40, xlarge 48. — [functional/size/size.json5](https://github.com/primer/primitives/blob/main/src/tokens/functional/size/size.json5); coarse-pointer overrides set `minTarget.auto` = 44px — [size-coarse.json5](https://github.com/primer/primitives/blob/main/src/tokens/functional/size/size-coarse.json5)
- **Breakpoints:** 320, 544, 768, 1012, 1280, 1400 px. — [breakpoints.json5](https://github.com/primer/primitives/blob/main/src/tokens/functional/size/breakpoints.json5)
- **Typography:** sizes xs 0.75rem, sm 0.875rem, md 1rem, lg 1.25rem, xl 2rem, 2xl 2.5rem. Line heights tight 1.25, snug 1.375, normal 1.5, relaxed 1.625, loose 1.75. Weights 300–600. Roles: body medium = sm (14px), display = 2xl / snug / medium weight, titles semibold. Display text uses a separate `fontStack.sansSerifDisplay`. — [base/typography](https://github.com/primer/primitives/blob/main/src/tokens/base/typography/typography.json5); [functional/typography](https://github.com/primer/primitives/blob/main/src/tokens/functional/typography/typography.json5)
- **Motion:** base durations 0–1000 ms in 50/100 ms steps. Functional: micro 100, short 200, medium 300, long 500 ms. Easing: hover → ease `(0.25,0.1,0.25,1)`, enter → easeOut `(0.3,0.8,0.6,1)`, exit → easeIn `(0.7,0.1,0.75,0.9)`, move → easeInOut `(0.6,0,0.2,1)`. — [timing.json5](https://github.com/primer/primitives/blob/main/src/tokens/base/motion/timing.json5); [easing.json5](https://github.com/primer/primitives/blob/main/src/tokens/base/motion/easing.json5); [motion.json5](https://github.com/primer/primitives/blob/main/src/tokens/functional/motion/motion.json5)
- **Accessibility, colour:** text "**must** meet a contrast ratio of 4.5:1", or 3:1 for large text. Input borders, selected states and functional icons need 3:1, and decorative icons beside a label are exempt. Validation "must not rely on color as the sole way". GitHub "is required to honor WCAG AA-level compliance". The default Day and Night themes "must both satisfy WCAG". Dark Dimmed is intentionally low-contrast and exempt. There are Light and Dark High Contrast sub-themes. "Forced color mode… should not be overridden to satisfy aesthetic desires." — [Primer: Color considerations](https://primer.style/accessibility/design-guidance/color-considerations/)
- **Accessibility, focus:** a blue outline. Use `:focus-visible`, and never remove the outline without a replacement. On modals, focus moves in and returns to the trigger. On removal, focus never falls back to `body`. No pixel width is given. — [Primer: Focus management](https://primer.style/accessibility/design-guidance/focus-management/)

### Inferences
- Primer's **pointer-aware minimum target** (16 fine / 44 coarse, switched by a coarse-pointer media query) and its **three inline-padding densities per control size** map onto Inceptor's density axis. Both can be taken as MIT tokens without looking like GitHub.
- Its **"default themes must pass, opt-in low-contrast themes may not"** rule is a usable policy for Inceptor: the light and dark modes in a generated DESIGN.md must clear 4.5:1, while a user-selectable "dimmed" variant would be documented as exempt.
- Visually Primer overlaps the existing "Terminal / developer" and "Product clarity" directions. Its look (system font, 6px radius, blue links, grey borders) is GitHub-recognisable but generic, so it is a rule source, not a new direction.

### Gaps
- The literal font stack strings (`fontStack.sansSerif` and `sansSerifDisplay`, for example whether Mona Sans is used) were not located in the files fetched.
- Primer's focus outline width and offset tokens were not found in the files read.

---

## 5. Atlassian Design System (ADS)

### Takeaway
ADS has a mature token set: 8px-based space (2–80), radius 2/4/6/8/12/16 plus a 25% "tile", Atlassian Sans at 14/20 body with a variable-font weight of 653 for headings, two-layer raised/overlay shadows, and a motion set that includes an `ease-out-expo`, a CSS `linear()` spring and durations from 50 to 600 ms. The npm packages say Apache-2.0, but the ADS licence at atlassian.design restricts use to building Atlassian add-ons. That conflict makes ADS a rule source only.

### Cited Findings
- **Licence conflict:** `@atlaskit/tokens` 20.15.0 ships an Apache-2.0 LICENSE ("Copyright 2019 Atlassian Pty Ltd"), and so do `@atlaskit/button`, `@atlaskit/primitives` and `@atlaskit/icon` ([npm @atlaskit/tokens](https://www.npmjs.com/package/@atlaskit/tokens)). Separately, the ADS licence covers "documentation, visual assets, code packages…". It grants a licence only "in connection with creating, testing, otherwise using, and distributing plugins, extensions, add-ons" for Atlassian products, forbids derivative works and distribution to third parties, and adds that open-source-licensed code may carry extra rights "however, when you use the ADS as part of the Developer Platform, you must comply with this License Agreement." — [atlassian.design/license](https://atlassian.design/license)
- **Typography:** "Using our app (product) typefaces, Atlassian Sans and Atlassian Mono". Scale: Heading XXL 32/36, XL 28/32, L 24/28, M 20/24, S 16/20, XS 14/20, XXS 12/16; Body L 16/24, Body M (default) 14/20, Body S 12/16; Code 12/20. Rem units "so text can scale". The page gives no date for the refresh and cites no legibility research. — [atlassian.design/foundations/typography](https://atlassian.design/foundations/typography). In the token artefacts, heading tokens are `normal 653 …` (variable weight 653). Families: `"Atlassian Sans", ui-sans-serif, -apple-system…`, `"Atlassian Mono", ui-monospace…`, and brand heading `"Charlie Display"`. — [npm @atlaskit/tokens 20.15.0](https://www.npmjs.com/package/@atlaskit/tokens) (dist/esm/artifacts/themes/atlassian-typography.js)
- **Space:** 0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80 px (space-0 … 1000). Newer semantic `space-gap-*` and `space-inset-*` tokens are computed from "dynamic" variables with `round(nearest, …, 1px)`. — [npm @atlaskit/tokens](https://www.npmjs.com/package/@atlaskit/tokens) (atlassian-spacing.js)
- **Radius:** xsmall 2px, small 4px, medium 6px, large 8px, xlarge 12px, xxlarge 16px, full, and `radius-tile: 25%`. — same package (atlassian-shape.js)
- **Elevation (light):** raised `0 1px 1px #1E1F2140, 0 0 1px #1E1F214F`; overlay `0 8px 12px #1E1F2126, 0 0 1px #1E1F214F`; overflow `0 0 8px #1E1F2129, 0 0 1px #1E1F211F`. — same package (atlassian-light.js)
- **Motion:** durations instant 0, xxshort 50, xshort 100, short 150, medium 200, long 250, xlong 400, xxlong 600 ms. Easings: out-practical `(0.4,1,0.6,1)`, in-practical `(0.6,0,0.8,0.6)`, out-bold `(0,0.4,0,1)`, inout-bold `(0.4,0,0,1)`, out-expo `(0.16,1,0.3,1)`, out-quart `(0.25,1,0.5,1)`, and a `linear(…)` spring that overshoots to about 1.024. — same package (atlassian-motion.js)
- **Colour:** light text #292A2E, surface #FFFFFF, brand-bold #1868DB, border-focused #4688EC. Dark text #CECFD2, surface #1F1F21, brand-bold #669DF1. The package ships increased-contrast light and dark themes. — same package (atlassian-light.js, atlassian-dark.js, …increased-contrast…). **[computed]** #1868DB on white = 5.20:1; #669DF1 on #1F1F21 = 6.00:1.

### Inferences
- ADS is the clearest case of **"MIT/Apache on npm, restrictive on the website"**. Inceptor should not copy ADS values verbatim into generated projects. The ideas behind them are not protected and are convergent: rem-based type, two-layer shadows, an increased-contrast theme, a CSS `linear()` spring.
- A spring expressed as CSS `linear()` easing is worth recording for Inceptor's `lively` motion: it gives real overshoot without JS, and it is easy to switch off under `prefers-reduced-motion`.

### Gaps
- The date of ADS's typography refresh (the move to Atlassian Sans) and the licence of the Atlassian Sans font itself were not found.
- The source format of ADS tokens (DTCG or not) was not determined. Only built JS/CSS artefacts were inspected.

---

## 6. Salesforce Lightning Design System 2 (SLDS 2 / Cosmos)

### Takeaway
SLDS 2 (beta announced 2025-02-20, "Spring '25") replaces design tokens with **global styling hooks** (`--slds-g-*` CSS custom properties). Its default Cosmos theme is "circular motifs, refreshed colors, improved typography". In token terms that means radius 4/8/12/20 px (twice SLDS 1's 2/4/8/16), buttons, avatars and radios on `radius-border-circle`, brand blue #066afe and a slightly larger heading scale. The code is BSD-3-Clause, and the icons and images are CC BY-ND 4.0.

### Cited Findings
- **What and when:** SLDS 2 is "the foundation for the agentic design system for Salesforce products". Published 2025-02-20 with the page title "SLDS 2 Beta". It is a styling framework "decoupled from the default visual style". Cosmos adds an "enriched color palette", nine accent colours, a "reader-friendly typography scale" and "adaptable spacing". The post plans unstyled "primitive" components and an Agentic Experience Figma library, and presents dark mode as a future capability. — [Salesforce: What is SLDS 2](https://www.salesforce.com/blog/what-is-slds-2/)
- "SLDS 2 replaces design tokens with a system of CSS custom variables called global styling hooks. The Salesforce Cosmos theme uses SLDS 2". "Component styling hooks aren't currently supported in SLDS 2". Global hooks also work in SLDS 1. — **[secondary: search summary of]** [developer.salesforce.com: Compare SLDS versions](https://developer.salesforce.com/docs/platform/lwc/guide/create-components-css-slds1-slds2.html)
- **Hook values (from `@salesforce-ux/sds-metadata` 2.264.1, which ships `valueToStylingHooks.cosmos.json` and `…slds.json`; the cookbook CSV calls the Cosmos column "Kondo"):**
  - Radius border-1…4: Cosmos 0.25 / 0.5 / 0.75 / 1.25 rem (4/8/12/20 px) vs SLDS 1 2/4/8/16 px. Uses: border-1 badges, checkboxes, pills; border-2 text inputs, comboboxes, popovers, tooltips; border-3 listboxes, menus; border-4 cards and modals. `--slds-g-radius-border-circle` (100%) lists "Buttons, Button icons, Avatars, Radios", and there is a pill hook at 15rem.
  - Font scale: base 13px (0.8125rem); scale-1 14px; scale-2 16px; scale-4 24px in Cosmos (20px in SLDS 1); scale-6 32px (28); scale-8 48px (42). Font family `system-ui, -apple-system, … Segoe UI, Roboto…` (the system stack, no brand font).
  - Spacing 1…12: 4, 8, 12, 16, 24, 32, 40, 48, 56, 64, 72, 80 px. Sizing 1…16: 2 … 480 px.
  - Shadows: shadow-1 `0 0 2px 0 #18181814, 0 2px 4px 1px #18181828` … shadow-4 `0 24px 48px -4px #18181833`.
  - Colour: brand-base-50 #066afe in Cosmos vs #0176d3 in SLDS 1.
  
  — [npm @salesforce-ux/sds-metadata](https://www.npmjs.com/package/@salesforce-ux/sds-metadata) (dist/SLDSStylingHooks.csv, valueToStylingHooks.*.json). **[computed]** #066afe on white = 4.67:1.
- **Licence:** "Source code is licensed under BSD 3-Clause"; "All icons and images are licensed under Creative Commons Attribution-NoDerivatives 4.0". — [salesforce-ux/design-system README](https://github.com/salesforce-ux/design-system/blob/master/README.md); [LICENSE.txt](https://github.com/salesforce-ux/design-system/blob/master/LICENSE.txt). `@salesforce-ux/design-system` 2.264.3 is BSD-3-Clause. `@salesforce-ux/design-system-2` 2.264.2 says "SEE LICENSE IN LICENSE.txt". — [npm @salesforce-ux/design-system-2](https://www.npmjs.com/package/@salesforce-ux/design-system-2)
- **Tooling:** SLDS Linter and SLDS Validator find hard-coded values and replace them with hooks, and the npm registry also lists `@salesforce-ux/slds-linter` 2.0.0 and `eslint-plugin-slds` 2.0.0. — [Salesforce: What is SLDS 2](https://www.salesforce.com/blog/what-is-slds-2/); [npm @salesforce-ux/slds-linter](https://www.npmjs.com/package/@salesforce-ux/slds-linter)

### Inferences
- **Cosmos is a ready-made "friendlier enterprise" delta:** doubling every radius step (2/4/8/16 → 4/8/12/20), making action buttons circular or pill-shaped, and bumping heading steps (20 → 24, 28 → 32). This is a documented, real-world way to turn a "crisp" product into a "round" one without changing density. Inceptor's shape axis could model it as a per-role radius (field 8, menu 12, card 20, button pill).
- A **"value → hook" linter** that flags raw values and suggests the matching token is the same idea as Inceptor's slop scanner and centinela token checks, so SLDS Linter is prior art worth citing.
- Clone risk is low for the geometry alone. #066afe + pill buttons + 13px system-font base + Salesforce cloud iconography would read as Salesforce.

### Gaps
- Cosmos motion and duration hooks were not found in the hook catalogue: no `--slds-g-duration*` hooks matched.
- The official Global Styling Hooks Index page was not fetched. Values come from Salesforce's own published metadata package, not from the docs site.
- Whether SLDS 2 left beta and became GA for all orgs by 2026-12 was not confirmed.

---

## 7. Adobe Spectrum 2

### Takeaway
Spectrum 2 (announced 2023-12-12, rolled out across 2024–2025, with React Spectrum S2 1.0.0 on 2025-12-16) is the reference for **"friendly rounded and accessible"**. Corner radius scales with component size (3–10 px), buttons have fixed pill radii (12/20/24), there is a 2px focus ring with a 2px gap and an 8px spacing base. Component heights are 24/32/40/48 on desktop and +25% on mobile (30/40/50/60). Greys were adjusted for more contrast. Code and tokens are Apache-2.0, and the Adobe Clean font is proprietary.

### Cited Findings
- **Principles:** "Every experience should 'feel at home'"; "should be accessible and inclusive"; "should not only be functional, but joyful too". Visual changes: "rounded corners on panels and toolbars are paired with rounder and more playful icons"; "We adjusted our gray system to provide more contrast"; the colour system was rebuilt on Adobe brand colours; extra highlight colour was removed from common controls ("when everything is important, nothing is important"); depth and elevation separate navigation from content. Adaptive palettes, user-adjustable density and contrast, CVD-revised palettes. The article cites no formal research, only design influences and internal workshops with 100+ people. — [adobe.design: Introducing Spectrum 2](https://adobe.design/stories/design-for-scale/introducing-spectrum-2); [Adobe blog, 2023-12-12](https://blog.adobe.com/en/publish/2023/12/12/adobe-unveils-spectrum-2-design-system-reimagining-user-experience-over-100-adobe-applications)
- **Tokens (`@adobe/spectrum-tokens` 15.9.1, Apache-2.0, npm-modified 2026-11-22; source repo renamed `adobe/spectrum-design-data`):**
  - Corner radius 75 = 3px, 100 = 4, 200 = 5, 300 = 6, 400 = 7, 500 = 8, 600 = 9, 700 = 10, 800 = 16, full = 0.5 (a 50% ratio).
  - Size-dependent radius: medium radius at extra-small 6, small 7, medium 8, large 9, extra-large 10. Small radius at small 3, medium 4, large 5, extra-large 6. Large default 10, extra-large default 16.
  - Button radii: small 12, large 20, extra-large 24 px (pills at the matching heights).
  - Spacing 50 = 2, 75 = 4, 100 = 8, 200 = 12, 300 = 16, 400 = 24, 500 = 32, 600 = 40, 700 = 48, 800 = 64, 900 = 80, 1000 = 96 px.
  - Component height 75/100/200/300 = 24/32/40/48 px on desktop and 30/40/50/60 px on mobile.
  - Font sizes 75 = 12, 100 = 14, 200 = 16, 300 = 18, 400 = 20, 1000 = 40, 1300 = 58 on desktop; on mobile 15/17/19/22/24/49/70. Line heights 1.3 (headings) and 1.5 (body).
  - `sans-serif-font-family` "Adobe Clean Spectrum VF".
  - `focus-indicator-thickness` 2px, `focus-indicator-gap` 2px.
  - Drop shadow y 1/2/6 px with blur 6/8/16 px.
  - `background-base-color` light #ffffff, dark rgb(17,17,17). Accent background light rgb(59,99,251). Neutral content colour rgb(41,41,41) light / rgb(219,219,219) dark.
  
  — [npm @adobe/spectrum-tokens](https://www.npmjs.com/package/@adobe/spectrum-tokens); source files [layout.json](https://github.com/adobe/spectrum-design-data/blob/main/packages/tokens/src/layout.json) and [typography.json](https://github.com/adobe/spectrum-design-data/blob/main/packages/tokens/src/typography.json). **[computed]** rgb(59,99,251) on white = 4.81:1.
- **Token format:** custom JSON with `value` / `sets` (light/dark/wireframe and desktop/mobile sets), not DTCG `$value`. The renamed repo also ships MCP servers ("Spectrum Design Data MCP", "S2 Docs MCP") that give AI assistants structured access to tokens and docs. — [adobe/spectrum-design-data README](https://github.com/adobe/spectrum-design-data/blob/main/README.md)
- **No motion tokens** (`animation-*`) are present in spectrum-tokens 15.9.1's `dist/json/variables.json`. — [npm @adobe/spectrum-tokens](https://www.npmjs.com/package/@adobe/spectrum-tokens) (checked 2026-12-04)
- **Licence / implementation status:** `@react-spectrum/s2` is Apache-2.0, 1.0.0 published 2025-12-16, 1.9.0 current (npm-modified 2026-12-02). `@adobe/react-spectrum` 3.47.8, `@spectrum-web-components/bundle` 1.12.6 and spectrum-css are all Apache-2.0. — [npm @react-spectrum/s2](https://www.npmjs.com/package/@react-spectrum/s2); [react-spectrum LICENSE](https://github.com/adobe/react-spectrum/blob/main/LICENSE)

### Inferences
- **Size-proportional radius** is Spectrum 2's most borrowable idea for Inceptor's shape axis. Radius grows with component height (roughly 0.2 × height for controls), with pills reserved for buttons. This prevents the "same radius on everything" look that the AI-default critique names (section 9).
- **Mobile +25% sizing** (32 → 40, 14 → 17 px) is a concrete, Apache-2.0 rule for coarse pointers and aligns with Primer's 44px coarse target.
- Clone risk: Adobe Clean is not available, so S2 + Adobe Clean cannot be cloned. Pill buttons + blue #3b63fb + 2px gap ring + 8px panels on a near-white canvas would still recall Adobe Express. Use a different hue family and type pairing.

### Gaps
- Spectrum 2's motion guidance (durations and easings) is not in the token package. Whether it is documented elsewhere (s2.spectrum.adobe.com) was not checked.
- The Adobe Clean font licence was not looked up. That it is proprietary is inferred from the Adobe branding and its absence from OFL sources.

---

## 8. Government systems: GOV.UK Design System and USWDS

### Takeaway
These two have the strongest published **evidence culture** (component research sections, testing with disabled users, assistive-technology matrices), the plainest style and the most permissive licences: GOV.UK Frontend is MIT with OGL docs, and USWDS is CC0 for GSA work plus OFL/Apache third-party parts. Two caveats: GDS Transport and the crown/brand are restricted to government domains, and GOV.UK's spacing is a 5px scale, not 4/8. Inceptor already has a "Civic plain" direction, so these feed rules rather than a new direction.

### Cited Findings
- **GOV.UK licence:** "the codebase is released under the MIT License… The documentation is © Crown copyright and available under the terms of the Open Government 3.0 licence." — [govuk-frontend README](https://github.com/alphagov/govuk-frontend/blob/main/README.md); [LICENSE.txt](https://github.com/alphagov/govuk-frontend/blob/main/LICENSE.txt) ("Crown Copyright (Government Digital Service)"). Current release: govuk-frontend 6.6.0 (2026-10-15). 6.0.0 shipped 2026-02-09 and 5.10.0 on 2025-05-01. — [npm govuk-frontend](https://www.npmjs.com/package/govuk-frontend)
- **Font restriction:** "If your service is on the service.gov.uk subdomain you must use the GDS Transport font… If your service is publicly available on a subdomain other than service.gov.uk, use an alternative typeface." — [GOV.UK Design System: Typeface](https://design-system.service.gov.uk/styles/typeface/). Default stack: `"GDS Transport", arial, sans-serif`. — [_typography-font.scss](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/settings/_typography-font.scss)
- **Brand refresh 2025:** GOV.UK Frontend v5.10.0 changed the header, footer, cookie banner and service navigation. The brand guidelines were published 2025-06-25, and v6 pre-releases removed the `govuk-tint`/`govuk-shade` functions in favour of a new palette. — **[secondary: search summary of]** [GOV.UK brand guidelines](https://www.gov.uk/government/publications/govuk-brand-guidelines), [brand refresh changes](https://frontend.design-system.service.gov.uk/brand-refresh-changes), [govuk-frontend discussion #6353](https://github.com/alphagov/govuk-frontend/discussions/6353)
- **Tokens (govuk-frontend 6.6.0 source):**
  - Spacing points 0, 5, 10, 15, 20, 25, 30, 40, 50, 60 px ([_spacing.scss](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/settings/_spacing.scss)).
  - Page width 960px, gutter 30px. Border widths 5/10/4 px, form element 2px. Focus width 3px ([_measurements.scss](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/settings/_measurements.scss)).
  - Breakpoints mobile 320, tablet 641, desktop 769 px ([_media-queries.scss](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/settings/_media-queries.scss)).
  - Body type point "19" = 19px/25px, with the comment "Stay at 19/25 at all sizes". 24 = 21/25 → 24/30; 36 = 27/30 → 36/40; 48 = 32/35 → 48/50; 80 = 53/55 → 80 px on tablet and up ([_typography-responsive.scss](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/settings/_typography-responsive.scss)).
  - Palette primaries: blue #1d70b8, green #0f7a52, red #ca3535, yellow #ffdd00, black #0b0c0c. Functional: brand = blue, text = black, focus = yellow, focus-text = black, link = blue shade-10, template background = blue tint-95. Body text is near-black (with a source comment that it avoids printers using colour ink). ([_colours-palette--internal.scss](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/settings/_colours-palette--internal.scss); [_colours-functional.scss](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/settings/_colours-functional.scss)).
  - Focus style `govuk-focused-text`: transparent 3px outline (kept for forced-colours mode), yellow background, `box-shadow: 0 -2px yellow, 0 4px black` ([helpers/_focused.scss](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/helpers/_focused.scss)).
  
  **[computed]** #0b0c0c on #ffdd00 = 14.55:1; #1d70b8 on white = 5.17:1.
- **Accessibility and evidence:** WCAG 2.2 AA. "released version 5.0.0 of GOV.UK Frontend with WCAG 2.2 AA compliant components" (2023-12-08). Manual testing uses a browser × assistive-technology matrix: screen readers, magnifiers, speech recognition, high contrast. Automated testing uses jest-axe, @axe-core/puppeteer and html-validate, with the caveat "only about 30% of issues are found by automated testing tools". "user research must include disabled people". — [GOV.UK accessibility strategy](https://design-system.service.gov.uk/accessibility/accessibility-strategy/)
- **Evidence in component guidance (example: Button):** "Testing on GOV.UK has shown that using green as the colour of start buttons improved click-through rates". Avoid multiple default buttons and left-align the primary action. "Disabled buttons have poor contrast and can confuse some users, so avoid them". Button text is sentence case and describes the action ("Save and continue"). Double-click prevention only when research shows double submissions, and never as the only protection. — [GOV.UK Design System: Button](https://design-system.service.gov.uk/components/button/)
- **USWDS principles:** "Start with real user needs", "Earn trust", "Embrace accessibility", "Promote continuity" ("Consistency is not necessarily conformity"), "Listen". The principles reflect the 21st Century IDEA. Conformance to "Revised 508 Standards and W3C WCAG 2.1" (the page names no level). Plain language via plainlanguage.gov; "Expect users to skim and scan". — [USWDS design principles](https://designsystem.digital.gov/design-principles/)
- **USWDS spacing:** "based on multiples of 8px": tokens 1px, 2px, 0.5 = 4, 1 = 8, 1.5 = 12, 2 = 16, 2.5 = 20, 3 = 24, 4 = 32, 5 = 40, 6 = 48, 7 = 56, 8 = 64, 9 = 72, 10 = 80, 15 = 120, plus named widths card 160 … widescreen 1400. — [USWDS spacing units](https://designsystem.digital.gov/design-tokens/spacing-units/)
- **USWDS type defaults:** sans = Source Sans Pro, serif = Merriweather, mono = Roboto Mono. Roles: UI sans, **heading serif**, body sans. — [_settings-typography.scss](https://github.com/uswds/uswds/blob/develop/packages/uswds-core/src/styles/settings/_settings-typography.scss)
- **USWDS licence:** GSA modifications are "not subject to copyright within the United States" and are waived worldwide via CC0 1.0. Bundled Source Sans Pro, Merriweather and Public Sans are OFL 1.1, and the Material-derived icon sprite is Apache-2.0 + CC0. `@uswds/uswds` 3.14.0 (npm-modified 2026-08-18). — [USWDS LICENSE.md](https://github.com/uswds/uswds/blob/develop/LICENSE.md); [npm @uswds/uswds](https://www.npmjs.com/package/@uswds/uswds)

### Inferences
- **GOV.UK is the best citation source for a UX rulebook**: its claims are tied to research ("research shows…", "only if research supports it") and to tested AT combinations. The other systems mostly state principles without evidence.
- **Spacing exception:** GOV.UK's 5px rhythm shows that a 4/8 grid is a convention, not a law. Inceptor's density axis, which scales one `--spacing` base, can represent it.
- **Focus pattern worth generalising:** a high-contrast **background fill + thick bottom bar** for focused links, plus a **transparent outline kept for Windows forced-colours mode**. It is MIT-licensed and works on any hue. Copying the exact #ffdd00/#0b0c0c pairing reads as GOV.UK.
- USWDS's default of serif headings on sans body (Merriweather + Source Sans) is a civic pairing that is all OFL. Public Sans (OFL, GSA) is already in Inceptor's catalogue.

### Gaps
- USWDS's research repository (published usability studies, its maturity model) was not fetched.
- GOV.UK v6 release notes (the full list of visual changes) were not read. Only package dates and source values were checked.

---

## 9. Briefly: Ant Design v6, Radix Themes, Mantine, Chakra v3, shadcn/ui

### Takeaway
All five are MIT. Ant Design is a dense, 14px, 6px-radius enterprise system, and its default #1677ff fails 4.5:1 on white. Radix Themes is the most cleanly parametric (radius factor 0 / 0.75 / 1 / 1.5 and scaling 90–110%). shadcn/ui's default `--radius: 0.625rem` plus neutral OKLCH greys is the de-facto look of AI-generated apps. shadcn itself acknowledged in December 2025 that "all apps started looking the same" and shipped five styles through `shadcn create`.

### Cited Findings
- **Ant Design:** v6.0 released 2025-11 (about 2025-11-24). It requires React ≥ 18, defaults to a pure CSS-variables mode and drops IE. v5 moved to a one-year maintenance branch. — **[secondary]** [dev.to: Ant Design 6.0 is released](https://dev.to/zombiej/ant-design-60-is-released-bfa); [antd migration-v6](https://ant.design/docs/react/migration-v6). Current is `antd` 6.7.2 (npm-modified 2026-11-23), MIT ("Copyright (c) 2015-present Ant UED"). — [npm antd](https://www.npmjs.com/package/antd); [LICENSE](https://github.com/ant-design/ant-design/blob/master/LICENSE). Seed tokens: colorPrimary #1677ff, success #52c41a, warning #faad14, error #ff4d4f, fontSize 14, borderRadius 6, sizeUnit 4, sizeStep 4, controlHeight 32, lineWidth 1, motionUnit 0.1 (s), easings such as motionEaseOutCirc `(0.08,0.82,0.17,1)` and motionEaseOutBack `(0.12,0.4,0.29,1.46)`, system font stack. — [seed.ts](https://github.com/ant-design/ant-design/blob/master/components/theme/themes/seed.ts). **[computed]** #1677ff on white = **4.10:1, which fails 1.4.3 for normal text**, so white text on an antd primary button also fails.
- **Radix Themes:** `@radix-ui/themes` 3.3.0, MIT ("Copyright (c) 2023 WorkOS"), npm-modified 2026-01-31. Space 4, 8, 12, 16, 24, 32, 40, 48, 64 px × `--scaling`. Font sizes 12, 14, 16, 18, 20, 24, 28, 35, 60 px × scaling. Radius 1–6 = 3, 4, 6, 8, 12, 16 px × scaling × `--radius-factor`, where the factor takes the values 0, 0.75, 1 and 1.5 (theme radius none / small / medium / large / full) and `--scaling` takes 0.9, 0.95, 1, 1.05 and 1.1. — [npm @radix-ui/themes](https://www.npmjs.com/package/@radix-ui/themes) (styles.css); [radix-ui/themes LICENSE](https://github.com/radix-ui/themes/blob/main/LICENSE)
- **Mantine:** `@mantine/core` 9.8.3, MIT (npm-modified 2026-11-28). Default theme: primaryColor blue, defaultRadius md. Radius xs 2, sm 4, md 8, lg 16, xl 32. Spacing xs 10, sm 12, md 16, lg 20, xl 32. Font sizes 12/14/16/18/20 with line-heights 1.4–1.65. Breakpoints 36/48/62/75/88 em. Shadows layered `0 1px 3px rgba(0,0,0,.05)` + a larger soft layer. — [Mantine default-theme.ts](https://github.com/mantinedev/mantine/blob/master/packages/@mantine/core/src/core/MantineProvider/default-theme.ts); [npm @mantine/core](https://www.npmjs.com/package/@mantine/core)
- **Chakra UI v3:** `@chakra-ui/react` 3.38.0, MIT (npm-modified 2026-11-03). Radii 2xs 1, xs 2, sm 4, md 6, lg 8, xl 12, 2xl 16, 3xl 24, 4xl 32 px, full. Durations fastest 50, faster 100, fast 150, moderate 200, slow 300, slower 400, slowest 500 ms. — [chakra radius.ts](https://github.com/chakra-ui/chakra-ui/blob/main/packages/react/src/theme/tokens/radius.ts); [durations.ts](https://github.com/chakra-ui/chakra-ui/blob/main/packages/react/src/theme/tokens/durations.ts); [npm @chakra-ui/react](https://www.npmjs.com/package/@chakra-ui/react)
- **shadcn/ui defaults:** `--radius: 0.625rem` (10px) with derived sm = ×0.6, md = ×0.8, lg = ×1, xl = ×1.4, 2xl = ×1.8, 3xl = ×2.2, 4xl = ×2.6. Colours in OKLCH (`--background: oklch(1 0 0)`). — [shadcn-ui/ui apps/v4 globals.css](https://github.com/shadcn-ui/ui/blob/main/apps/v4/app/globals.css). MIT ("Copyright (c) 2023 shadcn"). — [LICENSE.md](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md). The `shadcn` CLI is 4.24.0 (npm-modified 2026-12-03). — [npm shadcn](https://www.npmjs.com/package/shadcn)
- **shadcn create (December 2025):** `npx shadcn create` chooses the component library (Radix or Base UI), icons, base colour, theme and fonts, and "rewrites the component code to match your setup". Styles: Vega ("The classic shadcn/ui look"), Nova ("Reduced padding and margins for compact layouts"), Maia ("Soft and rounded, with generous spacing"), Lyra ("Boxy and sharp. Pairs well with mono fonts") and Mira ("Compact. Made for dense interfaces"). The author concedes that over time "all apps started looking the same" and closes: "It's time to build something that doesn't look like everything else." — [shadcn changelog: shadcn create](https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create). A later "Luma" style was announced in March 2026, and third parties list further styles. — **[secondary, not fetched]** [shadcn changelog 2026-03 Luma](https://ui.shadcn.com/docs/changelog/2026-03-luma); [shadcnblocks: component styles](https://www.shadcnblocks.com/blog/shadcn-component-styles-vega-nova-maia-lyra-mira)
- **"AI look" commentary:** Lovable, v0 and Claude Code ship the same defaults (Inter, shadcn, Lucide, Tailwind spacing, slate/zinc neutrals, the same radius everywhere), and LLMs amplify defaults because the training code mostly uses defaults. The usual fixes are to override the primary colour, radius and font, or to give the model a design brief. — **[secondary, opinion pieces; partly vendor-written, not measured evidence]** [uxdesign.cc: AI design isn't ugly, it's fluent](https://uxdesign.cc/ai-design-isnt-ugly-it-s-fluent-and-that-s-the-problem-131b2f4eb78c); [GeekyAnts: Why everything your AI builds looks the same](https://geekyants.com/blog/why-everything-your-ai-builds-looks-the-same); [dev.to: How to fix the AI-generated look](https://dev.to/alanwest/how-to-fix-the-ai-generated-look-in-your-frontend-1ahh)

### Inferences
- **Inceptor-specific risk:** the scaffold's `shape: soft` uses radius 0.625rem (scripts/design-dna.mjs), exactly shadcn's default `--radius`. Combined with Inter-like grotesks and zinc neutrals, that is the "AI default" fingerprint. Consider moving `soft` off 0.625rem (to 0.5 or 0.75rem) and/or making radius size-proportional (section 7) so no generated project lands on the shadcn default by chance.
- Radix Themes' `radius-factor × scaling` model is a clean way to express the shape and density axes as two multipliers over one base scale. It is MIT, and Base UI-agnostic because it is plain CSS variables.
- shadcn's five styles (Vega, Nova, Maia, Lyra, Mira) are themselves becoming recognisable presets. An Inceptor direction should not map 1:1 onto one of them. For example, "boxy + mono" equals Lyra.

### Gaps
- Exact Ant Design v6 visual changes, if any, beyond architecture were not verified from the official v6 blog (404 at the guessed URL).
- No measured study (as opposed to opinion) quantifying the homogeneity of AI-generated UIs was found in this pass.

---

## 10. Cross-system synthesis: convergent rules a UX rulebook can cite

### Takeaway
Across the ten-plus systems the convergence is strong and quantifiable: a 4px base with an 8px rhythm (GOV.UK's 5px is the only outlier); 14px body for dense product UI against 16–19px for reading and public services; body line-height about 1.43–1.5; micro-interactions at 50–150 ms, standard transitions at 150–300 ms, large moves at 300–500 ms, and only dimming or emphasis beyond that; decelerate-in and accelerate-out curves; two-layer shadows; 2px-class focus rings with 3:1 contrast; targets of 24px minimum (WCAG AA) and 40–44px for touch; sentence case and plain language.

### Cited Findings
- **WCAG 2.2 anchors:** 1.4.3 Contrast (Minimum) AA, "at least 4.5:1". 1.4.11 Non-text Contrast AA, "at least 3:1". 2.4.11 Focus Not Obscured (Minimum) AA. 2.4.13 Focus Appearance AAA, "at least as large as the area of a 2 CSS pixel thick perimeter… contrast ratio of at least 3:1". 2.5.8 Target Size (Minimum) AA, "at least 24 by 24 CSS pixels" (with a spacing exception). 2.5.5 Target Size (Enhanced) AAA, "at least 44 by 44 CSS pixels". 2.3.3 Animation from Interactions AAA, "can be disabled". — [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- **Spacing base (4/8):**
  - Carbon 2–160 with an 8px mini-unit ([Carbon spacing](https://carbondesignsystem.com/elements/spacing/overview/)).
  - Fluent 2–32 including 6 and 10 "nudges" ([spacings.ts](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/global/spacings.ts)).
  - Primer 2–128 ([size.json5](https://github.com/primer/primitives/blob/main/src/tokens/base/size/size.json5)).
  - Polaris 1–128 ([npm @shopify/polaris-tokens](https://www.npmjs.com/package/@shopify/polaris-tokens)).
  - Atlassian 2–80 ([npm @atlaskit/tokens](https://www.npmjs.com/package/@atlaskit/tokens)).
  - SLDS 4–80 ([npm @salesforce-ux/sds-metadata](https://www.npmjs.com/package/@salesforce-ux/sds-metadata)).
  - Spectrum 2–96 ([npm @adobe/spectrum-tokens](https://www.npmjs.com/package/@adobe/spectrum-tokens)).
  - USWDS "multiples of 8px" ([USWDS spacing](https://designsystem.digital.gov/design-tokens/spacing-units/)).
  - Radix 4–64 ([npm @radix-ui/themes](https://www.npmjs.com/package/@radix-ui/themes)).
  - antd sizeUnit 4 ([seed.ts](https://github.com/ant-design/ant-design/blob/master/components/theme/themes/seed.ts)).
  
  Exceptions: GOV.UK 5/10/15…60 ([_spacing.scss](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/settings/_spacing.scss)) and Mantine 10/12/16/20/32 ([default-theme.ts](https://github.com/mantinedev/mantine/blob/master/packages/@mantine/core/src/core/MantineProvider/default-theme.ts)).
- **Body size by product type:** 14px with 20px line-height in Fluent ([typography](https://fluent2.microsoft.design/typography)), Atlassian ([typography](https://atlassian.design/foundations/typography)), antd (fontSize 14), Primer (body medium 0.875rem) and Spectrum desktop (font-size-100 = 14). SLDS base is 13px. 16px for long-form text (Atlassian Body L 16/24, Primer body large 1rem). GOV.UK 19/25 at all sizes ([_typography-responsive.scss](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/settings/_typography-responsive.scss)). Spectrum's mobile set raises 14 → 17 ([typography.json](https://github.com/adobe/spectrum-design-data/blob/main/packages/tokens/src/typography.json)).
- **Motion durations:**
  - Fluent 50/100/150/200/250/300/400/500 ([durations.ts](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/global/durations.ts)).
  - Carbon 70/110/150/240/400/700 ([Carbon motion](https://carbondesignsystem.com/elements/motion/overview/)).
  - Primer micro 100, short 200, medium 300, long 500 ([motion.json5](https://github.com/primer/primitives/blob/main/src/tokens/functional/motion/motion.json5)).
  - Atlassian 50–600 ([npm @atlaskit/tokens](https://www.npmjs.com/package/@atlaskit/tokens)).
  - Polaris 50–500 ([npm @shopify/polaris-tokens](https://www.npmjs.com/package/@shopify/polaris-tokens)).
  - Chakra 50–500 ([durations.ts](https://github.com/chakra-ui/chakra-ui/blob/main/packages/react/src/theme/tokens/durations.ts)).
  - antd motionUnit 100 ms ([seed.ts](https://github.com/ant-design/ant-design/blob/master/components/theme/themes/seed.ts)).
- **Enter = decelerate, exit = accelerate:** Carbon entrance `(0,0,0.38,0.9)` / exit `(0.2,0,1,0.9)` ([Carbon motion](https://carbondesignsystem.com/elements/motion/overview/)); Primer enter → easeOut, exit → easeIn ([motion.json5](https://github.com/primer/primitives/blob/main/src/tokens/functional/motion/motion.json5)); Fluent decelerate/accelerate families ([curves.ts](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/global/curves.ts)); Atlassian out-practical / in-practical ([npm @atlaskit/tokens](https://www.npmjs.com/package/@atlaskit/tokens)).
- **Two-layer shadows (tight + diffuse):** Fluent key + ambient ([elevation](https://fluent2.microsoft.design/elevation)), Atlassian raised/overlay ([npm @atlaskit/tokens](https://www.npmjs.com/package/@atlaskit/tokens)), SLDS shadow-1…3 ([npm @salesforce-ux/sds-metadata](https://www.npmjs.com/package/@salesforce-ux/sds-metadata)), Mantine ([default-theme.ts](https://github.com/mantinedev/mantine/blob/master/packages/@mantine/core/src/core/MantineProvider/default-theme.ts)). Dark mode raises shadow opacity, e.g. Fluent 14% → 28% ([elevation](https://fluent2.microsoft.design/elevation)). Carbon avoids shadows for layering and uses fill steps instead ([npm @carbon/themes](https://www.npmjs.com/package/@carbon/themes)).
- **Radius by role, not one global value:** Windows 4 controls / 8 overlays / 0 where edges meet ([Geometry](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/geometry)); SLDS Cosmos 4 badges / 8 fields / 12 menus / 20 cards / circle buttons ([sds-metadata](https://www.npmjs.com/package/@salesforce-ux/sds-metadata)); Spectrum radius by component size, pill buttons ([spectrum-tokens](https://www.npmjs.com/package/@adobe/spectrum-tokens)).
- **Focus indicators:** Spectrum 2px thickness + 2px gap ([layout.json](https://github.com/adobe/spectrum-design-data/blob/main/packages/tokens/src/layout.json)); Fluent double white/black stroke tokens ([lightColor.ts](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/alias/lightColor.ts)); GOV.UK 3px + yellow fill + 4px black bar ([_focused.scss](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/helpers/_focused.scss)); Carbon focus = blue-60 on light, white on dark ([npm @carbon/themes](https://www.npmjs.com/package/@carbon/themes)); Primer `:focus-visible` and never removing the outline without a replacement ([focus management](https://primer.style/accessibility/design-guidance/focus-management/)).
- **Targets and control heights:** Primer minTarget 44 (coarse) / 16 (fine), controls 24/28/32/40/48 ([size.json5](https://github.com/primer/primitives/blob/main/src/tokens/functional/size/size.json5)); Spectrum 24/32/40/48 desktop and 30/40/50/60 mobile ([spectrum-tokens](https://www.npmjs.com/package/@adobe/spectrum-tokens)); Carbon 24/32/40/48/64/80 ([@carbon/layout](https://www.npmjs.com/package/@carbon/layout)); antd controlHeight 32 ([seed.ts](https://github.com/ant-design/ant-design/blob/master/components/theme/themes/seed.ts)).
- **Content:** sentence case and no all-caps for emphasis (Fluent [typography](https://fluent2.microsoft.design/typography); GOV.UK [button](https://design-system.service.gov.uk/components/button/); Shopify **[secondary]** [grammar and mechanics](https://shopify.dev/docs/apps/design/content/grammar-and-mechanics)). Plain language / write for scanning (USWDS [principles](https://designsystem.digital.gov/design-principles/)). Button labels describe the action (GOV.UK [button](https://design-system.service.gov.uk/components/button/)). Avoid disabled buttons (GOV.UK, same page). Don't rely on colour alone (Primer [colour considerations](https://primer.style/accessibility/design-guidance/color-considerations/); GOV.UK warning button).
- **Token format convergence on DTCG:** the DTCG Format Module 2025.10 is the "first stable version" (2025-10-28). It is a W3C Community Group report, not a W3C Standard. — [W3C DTCG announcement](https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/); [designtokens.org TR 2025.10](https://www.designtokens.org/tr/2025.10/). Carbon (colours and themes) has adopted 2025.10 format and resolver files ([colors.tokens.json](https://github.com/carbon-design-system/carbon/blob/main/packages/colors/tokens/colors.tokens.json)), and Primer uses `$value` JSON5 ([radius.json5](https://github.com/primer/primitives/blob/main/src/tokens/functional/size/radius.json5)). Spectrum uses its own `value`/`sets` JSON ([spectrum-tokens](https://www.npmjs.com/package/@adobe/spectrum-tokens)), Fluent uses TS objects ([fluentui tokens](https://github.com/microsoft/fluentui/tree/master/packages/tokens/src/global)), and SLDS uses CSS hooks plus CSV/JSON metadata ([sds-metadata](https://www.npmjs.com/package/@salesforce-ux/sds-metadata)).

### Inferences
- **Rulebook defaults Inceptor can state with multi-system backing:**
  - (R1) Spacing on a 4px base. Allow a non-4 base only as a deliberate direction choice, such as civic 5px.
  - (R2) Body 14/20 for compact or tool density, 16/24 for regular, 18–19/25–28 for public-service or reading density. Body line-height ≥ 1.4.
  - (R3) Durations: micro ≤ 150 ms, standard 150–300 ms, large ≤ 500 ms. Nothing over 500 ms except backdrop dimming. Every transition must be switchable off under `prefers-reduced-motion` (WCAG 2.3.3).
  - (R4) Enter with an ease-out (decelerate) curve, exit with an ease-in (accelerate) curve.
  - (R5) Radius by role: controls < overlays/cards. Never round edges that touch. Pill radius only for buttons, tags and avatars, if at all.
  - (R6) Elevation as a tight key shadow plus a soft ambient one, with stronger opacity in dark mode, or no shadows and stepped surface fills (Carbon layering).
  - (R7) Focus: ≥ 2px indicator with ≥ 3:1 contrast against both the component and the background. Use `:focus-visible`. Keep a transparent outline for forced-colours mode.
  - (R8) Targets ≥ 24×24 always, ≥ 44 on coarse pointers (`@media (pointer: coarse)`). Control heights 32/40/48 with mobile +25%.
  - (R9) Sentence case, plain language, verb labels, no all-caps emphasis, no colour-only signals, avoid disabled buttons.
- **Brand-blue near the line:** several flagship primaries sit within 0.1–0.6 of the 4.5:1 line on white: Fluent #0078d4 at 4.53, SLDS #066afe at 4.67, Spectrum #3b63fb at 4.81, Carbon #0f62fe at 5.00 **[computed]**. antd's #1677ff fails at 4.10 **[computed]**. Inceptor's hue generator should verify text-on-fill and fill-on-surface contrast per mode, not assume that a "brand blue" passes.

### Gaps
- No cross-system empirical study comparing these rules' outcomes (for example, 14px vs 16px body in task completion) was found. Convergence is evidence of practice, not of effect, except for GOV.UK's tested claims and WCAG's normative thresholds.

---

## 11. Licence matrix: what Inceptor may borrow

### Takeaway
Freely borrowable code and token values (with attribution where the licence requires it) come from Fluent (MIT), Carbon (Apache-2.0), Primer (MIT), Spectrum tokens (Apache-2.0), GOV.UK Frontend (MIT, docs OGL), USWDS (CC0 + OFL), antd, Radix, Mantine, Chakra and shadcn (MIT), and SLDS code (BSD-3). The restricted ones are Polaris (Shopify-integrated apps only, and stand-alone apps must look different), the Atlassian Design System licence (add-ons only, no derivatives, despite Apache-2.0 on npm) and SLDS icons/images (CC BY-ND). Brand fonts are off-limits: Segoe UI, Adobe Clean, GDS Transport off government domains, Atlassian Sans by implication. IBM Plex is OFL with a Reserved Font Name.

### Cited Findings
| System | Code licence | Tokens | Docs / assets | Fonts | Source |
|---|---|---|---|---|---|
| Fluent 2 / Fluent UI React v9 | MIT | MIT (in repo) | icons MIT | Segoe UI: proprietary, "Exclusively included with Microsoft products" | [LICENSE](https://github.com/microsoft/fluentui/blob/master/LICENSE); [Segoe UI](https://learn.microsoft.com/en-us/typography/font-list/segoe-ui) |
| Carbon v11 | Apache-2.0 | Apache-2.0, DTCG 2025.10 | icons Apache-2.0 (`@carbon/icons`) | IBM Plex OFL-1.1, RFN "Plex" | [LICENSE](https://github.com/carbon-design-system/carbon/blob/main/LICENSE); [Plex LICENSE](https://github.com/IBM/plex/blob/master/LICENSE.txt) |
| Polaris | MIT text + field-of-use restriction | same restriction | icons same | Inter (OFL, third-party) | [LICENSE.md](https://github.com/Shopify/polaris/blob/main/LICENSE.md) |
| Primer | MIT | MIT | – | system stack | [LICENSE](https://github.com/primer/primitives/blob/main/LICENSE) |
| Atlassian DS | Apache-2.0 on npm | Apache-2.0 on npm | ADS licence: add-ons only, no derivatives | Atlassian Sans/Mono, Charlie: licence not found | [npm](https://www.npmjs.com/package/@atlaskit/tokens); [ADS licence](https://atlassian.design/license) |
| SLDS 2 | BSD-3-Clause | hooks in BSD package; metadata pkg ISC | icons/images CC BY-ND 4.0 | system stack | [README](https://github.com/salesforce-ux/design-system/blob/master/README.md); [npm sds-metadata](https://www.npmjs.com/package/@salesforce-ux/sds-metadata) |
| Spectrum 2 | Apache-2.0 | Apache-2.0 | – | Adobe Clean (proprietary, not verified) | [react-spectrum LICENSE](https://github.com/adobe/react-spectrum/blob/main/LICENSE); [npm spectrum-tokens](https://www.npmjs.com/package/@adobe/spectrum-tokens) |
| GOV.UK | MIT | MIT | docs OGL v3; crown/brand restricted | GDS Transport only on service.gov.uk | [README](https://github.com/alphagov/govuk-frontend/blob/main/README.md); [Typeface](https://design-system.service.gov.uk/styles/typeface/) |
| USWDS | CC0 (GSA mods) | CC0 | icon sprite Apache-2.0 + CC0 | Source Sans Pro, Merriweather, Public Sans OFL | [LICENSE.md](https://github.com/uswds/uswds/blob/develop/LICENSE.md) |
| Ant Design | MIT | MIT | – | system stack | [LICENSE](https://github.com/ant-design/ant-design/blob/master/LICENSE) |
| Radix Themes | MIT | MIT | – | system stack | [LICENSE](https://github.com/radix-ui/themes/blob/main/LICENSE) |
| Mantine / Chakra | MIT | MIT | – | system stack | [npm @mantine/core](https://www.npmjs.com/package/@mantine/core); [npm @chakra-ui/react](https://www.npmjs.com/package/@chakra-ui/react) |
| shadcn/ui | MIT | MIT | – | user choice | [LICENSE.md](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md) |

### Inferences
- For Inceptor's generated DESIGN.md, a **provenance note per borrowed rule** is cheap and covers the MIT/Apache attribution requirement when actual values are copied. Example: "two-tier radius after Windows 11 Geometry; values original". Ideas and convergent ratios (4px base, 2px focus ring) are not copyrightable. Specific token tables and code are.
- **Never vendor** Polaris tokens, ADS tokens or SLDS icons into a generated project. Never `@font-face` Segoe, Adobe Clean or GDS Transport.

### Gaps
- The Atlassian Sans and Adobe Clean licences were not located. Their status as proprietary is inferred.
- Whether the shopify.dev docs and atlassian.design docs (as opposed to code) carry separate content licences was not checked.

---

## 12. Distinctive signatures → candidate Inceptor directions vs clone risks

### Takeaway
Four signatures are distinctive enough, and legally borrowable as ideas, to seed new Inceptor directions that the existing 14 do not cover: **enterprise productive** (Carbon), **friendly rounded** (Spectrum 2 + SLDS Cosmos), **calm layered workspace** (Fluent) and, cautiously, **tactile bevel** (Polaris idea, generic values). Civic (GOV.UK/USWDS), developer (Primer) and dense admin (antd) already map onto Inceptor's "Civic plain", "Terminal / developer" and "Data-dense instrument panel" directions. A product looks like a clone when it combines a system's **font + signature hue + one signature shape**. Any one of the three alone is safe.

### Cited Findings
- **Enterprise productive (Carbon-inspired):** 8px mini-unit, square or 2px corners, depth from fill steps rather than shadows, light-weight large display type with semibold small headings, productive easing `(0.2,0,0.38,0.9)` at 70–150 ms, compact sizes 24/32/40. — [Carbon motion](https://carbondesignsystem.com/elements/motion/overview/); [2x Grid](https://carbondesignsystem.com/elements/2x-grid/overview/); [styles.ts](https://github.com/carbon-design-system/carbon/blob/main/packages/type/src/styles.ts); [@carbon/themes](https://www.npmjs.com/package/@carbon/themes)
- **Friendly rounded (Spectrum 2 + Cosmos-inspired):** radius proportional to size (3–10 px), pill buttons (12/20/24), Cosmos radii 4/8/12/20, circular buttons, higher-contrast greys, "functional and joyful", 2px + 2px-gap focus. — [Spectrum 2 article](https://adobe.design/stories/design-for-scale/introducing-spectrum-2); [spectrum-tokens](https://www.npmjs.com/package/@adobe/spectrum-tokens); [sds-metadata](https://www.npmjs.com/package/@salesforce-ux/sds-metadata)
- **Calm layered workspace (Fluent-inspired):** two-tier 4/8 radius, key + ambient shadows on a 2–64 ramp, frosted material only on transient surfaces, decelerate curves at 150–250 ms, 14/20 body, "Less visual clutter and noise keeps people centered, calm". — [Geometry](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/geometry); [elevation](https://fluent2.microsoft.design/elevation); [materials](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/materials); [principles](https://fluent2.microsoft.design/design-principles)
- **Tactile bevel (Polaris idea only):** inset 1px highlight/lowlight stacks on buttons, near-black primary fills. — [npm @shopify/polaris-tokens](https://www.npmjs.com/package/@shopify/polaris-tokens). The licence demands that stand-alone apps be "dissimilar and visually distinct". — [LICENSE.md](https://github.com/Shopify/polaris/blob/main/LICENSE.md)
- **Clone fingerprints (system → font + hue + shape):**
  - Fluent: Segoe UI + #0078d4 + 4/8 radius + Mica/Acrylic ([lightColor.ts](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/alias/lightColor.ts)).
  - Carbon: IBM Plex + #0f62fe + square + 16-column grid + G100 #161616 ([colors.tokens.json](https://github.com/carbon-design-system/carbon/blob/main/packages/colors/tokens/colors.tokens.json)).
  - Polaris: Inter + #303030 bevel buttons + #f1f1f1 canvas.
  - Atlassian: Atlassian Sans at weight 653 + #1868DB.
  - SLDS: system font at 13px + #066afe + circular buttons.
  - Spectrum: Adobe Clean + pill buttons + #3b63fb.
  - GOV.UK: GDS Transport + #ffdd00 focus + black/blue header + 19px body.
  - antd: #1677ff + 6px radius + 14px system font ([seed.ts](https://github.com/ant-design/ant-design/blob/master/components/theme/themes/seed.ts)).
  - shadcn: 0.625rem radius + zinc/neutral OKLCH greys + Inter/Geist + Lucide ([globals.css](https://github.com/shadcn-ui/ui/blob/main/apps/v4/app/globals.css); **[secondary]** AI-look commentary in §9).

### Inferences
Proposed new directions, expressed in Inceptor's existing DNA axes (`shape` sharp/crisp/soft/round; `depth` flat/soft/layered/hard; `density` compact/regular/airy; `motion` still/calm/lively; `neutral` pure/tinted/warm/cool):

- **"Enterprise productive"**
  - Axes: shape sharp|crisp; depth flat, with layering by surface steps (add a "stepped fills" note); density compact; motion still (≈ 90 ms, `cubic-bezier(0.2,0,0.38,0.9)`-like); neutral pure|cool; harmony monochrome + one signal.
  - Type: a grotesk with a light display weight. Exclude the `plex` pairing paired with a blue 255–265° hue (Carbon fingerprint).
  - Suits analytics, ops consoles, B2B admin.
  - Distinct from "Swiss" through component density and productive type roles, not poster scale.
- **"Friendly rounded"**
  - Axes: shape round, plus a rule that radius scales with component height and buttons are pills; depth soft; density regular|airy; motion lively but ≤ 250 ms with a CSS `linear()` spring; neutral tinted; mobile +25% control sizing.
  - Suits consumer, education, creative tools.
  - Distinct from "Playful illustrative" by being UI-first rather than illustration-first.
  - Avoid blue 225–235° pills on white (Spectrum/Cosmos), and avoid shadcn's Maia preset look.
- **"Calm layered workspace"**
  - Axes: shape crisp|soft as two-tier (controls ≈ 0.25rem, overlays ≈ 0.5rem); depth layered (key + ambient formula); density regular; motion calm (150–250 ms decelerate); neutral cool|tinted.
  - Optional frosted surface only for menus and popovers, which ties to glass_ui.md in this folder.
  - Suits productivity, docs, collaboration.
  - Avoid #0078d4-class azure + Segoe-like humanist sans.
- **"Tactile bevel"** (optional, lowest priority)
  - Axes: depth "bevel", which would be a new value (inset highlight/lowlight); near-black or deep-hue primary; shape soft.
  - Suits commerce and dashboards.
  - High clone risk with Polaris if paired with Inter + #303030 + grey #f1f1f1 canvas. Require a tinted or warm neutral and a non-neutral primary.
- **Cross-cutting anti-clone rule for the DNA generator:** reject any seed whose (font family, primary hue ±10°, signature shape) triple matches one of the fingerprints above, including shadcn's `0.625rem + neutral/zinc + Inter/Geist`.

### Gaps
- No user research was found showing that end users recognise a product as "Carbon-like" or "Fluent-like" from these features. The fingerprint list is expert judgement built from the token evidence, not a measured recognisability study.
- Whether these new directions would collide with Material 3 Expressive or Apple Liquid Glass signatures is covered by sibling notes in this folder (material_android.md, apple_hig_platform_adaptive.md, glass_ui.md), not here.
