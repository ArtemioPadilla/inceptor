# Design tokens and generative theming: a multi-axis "design DNA" for Inceptor

Research notes, compiled 2026-12-04. Scope: token formats, colour-generation algorithms, contrast science, typography, shape, elevation, density, motion, texture, how other systems parameterise "look", and procedural theme generators. Every axis gets an accessibility guardrail.

Repo context (read locally, not web-sourced): `scripts/accent.mjs` already converts sRGB↔OKLCH in plain ESM. It keeps only the hue of the user's colour, and it gamut-maps by lowering chroma in 0.004 steps ("Out-of-gamut colours lose chroma, never hue or lightness"). `ROADMAP.md` (#339) says the three `--look` landings "still read as siblings: making them clearly distinct needs look-specific blocks or tokens."

---

## 1. W3C Design Tokens Community Group (DTCG) format: status, structure, types, themes, tooling, and whether to emit it

### Takeaway
DTCG is now stable. Format Module 2025.10 and Resolver Module 2025.10 were both published on 28 Oct 2025 as Final Community Group Reports ("considered stable"). They are not W3C Recommendations. Terrazzo 2.x implements both. The resolver gives a standard way to express orthogonal axes such as light/dark × brand × density, which maps directly onto a "design DNA". Emitting a `.tokens.json` (and optionally a `.resolver.json`) next to the CSS is cheap in plain JS and worth doing as an interchange artefact. CSS custom properties should stay the runtime source of truth.

### Cited Findings
- The Format Module 2025.10 was published 28 Oct 2025. Its status calls it a Candidate Recommendation that is "considered stable". Media type is `application/design-tokens+json`, and `application/json` is also accepted. Recommended extensions are `.tokens` or `.tokens.json`. — [DTCG Format 2025.10](https://www.designtokens.org/tr/2025.10/format/); also [W3C CG report](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/)
- The W3C CG announced it as the "first stable version" on 28 Oct 2025, naming Style Dictionary and Terrazzo as reference implementations. — [W3C DTCG announcement](https://w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/) (via search summary)
- Token structure:
  - An object with `$value` is a token.
  - `$type` can be set on the token or inherited from the parent group, and tools must not guess types from values.
  - Optional keys are `$description`, `$extensions` (reverse-domain vendor data that tools must preserve) and `$deprecated` (bool or string).
  - Any object without `$value` is a group. `$root` gives a group a base token.
  - Names cannot start with `$` or contain `{`, `}` or `.`.
  — [DTCG Format 2025.10](https://www.designtokens.org/tr/2025.10/format/)
- Group inheritance: `$extends` deep-merges, local tokens override, and circular extension is invalid. — [DTCG Format 2025.10](https://www.designtokens.org/tr/2025.10/format/)
- Aliases come in two forms. Curly-brace references such as `{colors.blue}` resolve to a whole token's `$value`. JSON Pointer `$ref` (e.g. `#/colors/blue/$value/components/0`) can address sub-values, and tools must support it. Chains are allowed and cycles are errors. — [DTCG Format 2025.10](https://www.designtokens.org/tr/2025.10/format/)
- Types and value shapes:
  - `color`: object with `colorSpace`, `components`, optional `alpha` and `hex`. The full grammar is in the separate Color Module.
  - `dimension`: `{value, unit: "px"|"rem"}`.
  - `fontFamily`: string or array.
  - `fontWeight`: 1–1000 or a named alias.
  - `duration`: `{value, unit: "ms"|"s"}`.
  - `cubicBezier`: `[P1x,P1y,P2x,P2y]` with x in [0,1].
  - `number`.
  - `strokeStyle`: keyword or `{dashArray, lineCap}`.
  - `border`: `{color,width,style}`.
  - `transition`: `{duration,delay,timingFunction}`.
  - `shadow`: object or array of `{color,offsetX,offsetY,blur,spread}`.
  - `gradient` and `typography`: composite types. The typography example shows `fontFamily`, `fontSize`, `fontWeight` and `lineHeight`.
  — [DTCG Format 2025.10](https://www.designtokens.org/tr/2025.10/format/)
- A Dart DTCG parser says the colour type supports 14 colour spaces. — [w3c_dtcg_format on pub.dev](https://pub.dev/packages/w3c_dtcg_format) (search summary)
- Resolver Module 2025.10, published 28 Oct 2025 and "considered stable":
  - Files use the `.resolver.json` extension.
  - Root keys are `version` and `resolutionOrder` (both required), plus optional `name`, `description`, `sets` and `modifiers`.
  - `sets` hold token sources that merge in order, with the last one winning.
  - `modifiers` hold named `contexts` (e.g. light/dark), have an optional `default`, and need at least two contexts.
  - `resolutionOrder` is an ordered list where later entries override earlier ones.
  - Resolution stages: validate inputs, flatten, resolve aliases, output.
  - The spec's example uses a `theme` modifier with `light`, `lightHighContrast`, `dark` and `darkHighContrast`.
  - The spec gives `version` as `2025-10-01` in one place and `2025-11-01` in another, an internal inconsistency to check.
  — [DTCG Resolver 2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-resolver-20251028/)
- A Nov 2025 proposal (#348) would add a first-class `$modes` array alongside the Resolver. It was still a proposal. — [public-design-tokens-log Nov 2025](https://lists.w3.org/Archives/Public/public-design-tokens-log/2025Nov/0002.html)
- Terrazzo 2.0's changelog lists full DTCG 2025.10 support, including resolvers. Under v2, colour tokens need `components` (the legacy `channels` form is rejected) and dimensions need object notation. Changelogs run to @terrazzo/parser and cli 2.4.0 and token-tools 2.5.0. Terrazzo calls Resolvers the successor to its legacy "modes". — [Terrazzo migrating to 2.x](https://terrazzo.app/docs/guides/migrating-v2/); [@terrazzo/parser 2.4.0 CHANGELOG](https://app.unpkg.com/@terrazzo/parser@2.4.0/files/CHANGELOG.md); [Terrazzo modes guide](https://terrazzo.app/docs/guides/modes)
- Style Dictionary was "in progress" on 2025.10 support as of Nov 2025. A Zeroheight note says Style Dictionary v5 adopted 2025.10 as its base format, and a July 2026 release added object-valued dimensions. — [public-design-tokens-log Nov 2025](https://lists.w3.org/Archives/Public/public-design-tokens-log/2025Nov/0006.html); [Zeroheight help article](https://help.zeroheight.com/hc/en-us/articles/48049028236187) (secondary source)

### Inferences
- **Mapping to Inceptor's axes.** Each DNA axis can be a resolver `modifier`:
  - `colorStrategy`
  - `typePair`
  - `shape`
  - `depth`
  - `density`
  - `motion`
  - `texture`
  - `appearance` (light/dark)
  - `contrast` (standard/high)

  The resolver is built for orthogonal combinations (`sets` hold the foundations, `modifiers` the axes). The generated project would ship a `theme.tokens.json` and a `theme.resolver.json` that record the chosen contexts.
- **Is it worth emitting DTCG?** Yes, as a secondary artefact. It costs about 100 lines of plain JS: walk the same token object that produces the CSS and wrap each value as `{ $type, $value }`. Benefits:
  - Figma / Tokens Studio / Terrazzo users can import the theme.
  - The token object doubles as a machine-readable "design DNA" record for agents (it fits the repo's `llms.txt` ethos).
  - It is schema-validatable.

  Don't adopt Style Dictionary or Terrazzo as runtime dependencies. The template already writes CSS directly, so a build tool adds nothing at init time. Terrazzo is optional for downstream users.
- **Colour in DTCG.** Emit `{ "colorSpace": "oklch", "components": [L, C, H], "hex": "#rrggbb" }`. The `hex` is the gamut-mapped sRGB fallback. I believe `oklch` is one of the Color Module's spaces, but I didn't open that module (see Gaps).
- **Motion in DTCG.** Durations and cubic-béziers map cleanly. Springs have no DTCG type and would go in `$extensions` (e.g. `dev.inceptor.spring: {stiffness, damping}`) alongside a generated CSS `linear()` easing.

### Gaps
- I did not open the separate DTCG Color Module, so the exact list of `colorSpace` values (including whether `oklch` and `display-p3` are allowed) is unverified. The page was also truncated before the full gradient and typography composite definitions.
- I could not confirm, from a primary source, the exact Style Dictionary v5 version that fully supports 2025.10 or resolvers. The evidence is a Zeroheight article and mailing-list posts.

---

## 2. Material 3 dynamic colour (HCT, material-color-utilities) and Material 3 Expressive (2025)

### Takeaway
Material builds every colour role from a small number of tonal palettes: primary, secondary, tertiary, neutral and neutral-variant. Each palette is a hue plus a chroma, sampled at tones 0–100 in HCT, a CAM16 hue/chroma space paired with L* tone. Each scheme "variant" is just a different recipe of (hue offset, chroma) per palette. That recipe table is the most reusable idea for Inceptor's "colour strategy" axis, and it ports to OKLCH in a few lines of JS.

Contrast is enforced separately. Each role has a starting tone, a contrast curve keyed to a contrastLevel from -1 to 1, and minimum tone deltas between paired roles. Material 3 Expressive (2025) adds a 35-shape library with shape morphing, larger corner tokens and spring-based motion schemes.

### Cited Findings
- **Variant descriptions** (Flutter `DynamicSchemeVariant`):
  - tonalSpot is the default and "Builds pastel palettes with a low chroma".
  - fidelity's palettes "match seed color, even if the seed color is very bright".
  - monochrome is "All colors are grayscale, no chroma".
  - neutral is "Close to grayscale, a hint of chroma".
  - vibrant: "Pastel colors, high chroma palettes. The primary palette's chroma is at maximum."
  - expressive: "Pastel colors, medium chroma palettes. The primary palette's hue is different from the seed color, for variety."
  - content is almost identical to fidelity. Its primary container is the seed adjusted for contrast with surfaces, and its tertiary is analogous to the seed.
  - rainbow and fruitSalad: "A playful theme - the seed color's hue does not appear in the theme."

  — [Flutter DynamicSchemeVariant](https://api.flutter.dev/flutter/material/DynamicSchemeVariant.html)
- **TonalSpot recipe** (MCU JS 0.2.7, HCT chroma units):
  - primary = (seed hue, chroma 36)
  - secondary = (seed hue, 16)
  - tertiary = (seed hue + 60°, 24)
  - neutral = (seed hue, 6)
  - neutralVariant = (seed hue, 8)

  — [scheme_tonal_spot.js @0.2.7](https://cdn.jsdelivr.net/npm/@material/material-color-utilities@0.2.7/scheme/scheme_tonal_spot.js)
- **Vibrant recipe:**
  - primary = (seed hue, chroma 200), i.e. clamped to the maximum available
  - secondary = (rotated hue, 24)
  - tertiary = (rotated hue, 32)
  - neutral = (seed hue, 10)
  - neutralVariant = (seed hue, 12)
  - Hue breakpoints [0, 41, 61, 101, 131, 181, 251, 301, 360]
  - Secondary rotations [18, 15, 10, 12, 15, 18, 15, 12, 12]
  - Tertiary rotations [35, 30, 20, 25, 30, 35, 30, 25, 25]

  — [scheme_vibrant.js @0.2.7](https://cdn.jsdelivr.net/npm/@material/material-color-utilities@0.2.7/scheme/scheme_vibrant.js)
- **Expressive recipe:**
  - primary = (seed hue + 240°, chroma 40)
  - secondary = (rotated, 24)
  - tertiary = (rotated, 32)
  - neutral = (seed hue + 15°, 8)
  - neutralVariant = (seed hue + 15°, 12)
  - Hue breakpoints [0, 21, 51, 121, 151, 191, 271, 321, 360]
  - Secondary rotations [45, 95, 45, 20, 45, 90, 45, 45, 45]
  - Tertiary rotations [120, 120, 20, 45, 20, 15, 20, 120, 120]
  - Licence: Apache-2.0.

  — [scheme_expressive.js @0.2.7](https://cdn.jsdelivr.net/npm/@material/material-color-utilities@0.2.7/scheme/scheme_expressive.js)
- In the current repo, the scheme classes are thin wrappers that pass `sourceColorHcts`, `variant`, `contrastLevel`, `isDark`, `platform` and `specVersion` to `DynamicScheme`. Per-role tones and contrast are defined in `color_spec_2021.ts`. — [scheme_expressive.ts (main)](https://github.com/material-foundation/material-color-utilities/blob/main/typescript/scheme/scheme_expressive.ts)
- **Contrast curves in `color_spec_2021.ts`:**
  - On-colors for primary, secondary, tertiary, error, surface and fixed roles use `ContrastCurve(4.5, 7, 11, 21)`.
  - On-surface-variant and on-container roles use `(3, 4.5, 7, 11)`.
  - On-background uses `(3, 3, 4.5, 7)`.
  - For FIDELITY and CONTENT, primaryContainer takes the source colour's tone.
  - For MONOCHROME, many roles take extreme tones (e.g. primary T0 in light, T100 in dark).

  — [color_spec_2021.ts](https://github.com/material-foundation/material-color-utilities/blob/main/typescript/dynamiccolor/color_spec_2021.ts)
- The four curve values correspond to contrastLevel -1.0, 0.0, 0.5 and 1.0 (low, normal/default, medium, high). Where a pairing misses its target, MCU adjusts the foreground's tone, and the target is a "soft goal" that may not always be reached. — [contrast_curve.d.ts @0.4.0](https://cdn.jsdelivr.net/npm/@material/material-color-utilities@0.4.0/dynamiccolor/contrast_curve.d.ts); [dynamic_scheme.d.ts @0.4.0](https://cdn.jsdelivr.net/npm/@material/material-color-utilities@0.4.0/dynamiccolor/dynamic_scheme.d.ts) (via search summary)
- **Scheme generation constraints.** Hard constraints:
  1. Foreground/background contrast must fall within a specified range.
  2. Certain roles must fall within specified tone ranges.
  3. The tone delta between x and xContainer must exceed a minimum.
  4. secondaryContainer prioritises matching chroma over tone.
  5. tertiaryContainer must not be "disliked" (otherwise it is lightened).

  Soft constraints: stay close to the reference tones, distribute tones evenly, and reach ideal contrast where possible. Primary is T40 in light and T80 in dark.

  — [MCU concepts/scheme_generation.md (chromium mirror)](https://chromium.googlesource.com/external/github.com/material-foundation/material-color-utilities/+/91da30d89e70c3dc9575ec71a1ebe8874d881f29/concepts/scheme_generation.md)
- The 2025 colour spec added new values for Neutral, Tonal Spot, Expressive and Vibrant (a `ColorSpec2025` file with per-variant multipliers). The exact numbers were not visible in the sources I reached. — [chromium mirror ColorSpec2025.kt](https://chromium.googlesource.com/external/github.com/material-foundation/material-color-utilities/+/91da30d89e70c3dc9575ec71a1ebe8874d881f29/kotlin/dynamiccolor/ColorSpec2025.kt) (search summary only)
- Dark-mode elevation history:
  - Material 2 lightened dark surfaces with a white overlay of opacity (4.5·ln(elevation+1)+2)%, about 5% at 1dp and 16% at 24dp, on a #121212 base.
  - Android docs say elevation overlays were replaced by the tonal surface colour system in M3.

  — [Flutter ElevationOverlay.overlayColor](https://api.flutter.dev/flutter/material/ElevationOverlay/overlayColor.html); [Material 2 dark theme](https://m2.material.io/design/color/dark-theme); [Android elevation package](https://developer.android.com/reference/com/google/android/material/elevation/package-summary?authuser=0) (via search summary)
- **M3 Expressive (2025):**
  - Google's codelab describes "a new set of 35 shapes" with built-in shape-morph motion, plus a token-driven motion system.
  - Wear OS guidance describes expressive motion as shape morphing and spring animations.

  — [M3 Expressive codelab](https://codelabs.developers.google.com/codelabs/mdc-102-objc); [Wear M3 Expressive design language](https://developer.android.com/design/ui/wear/guides/get-started/design-language)
- Compose Material3 `ShapeDefaults` adds `ExtraLargeIncreased` ("slightly larger than ExtraLarge") and `ExtraExtraLarge`. Third-party sources put these at about 32dp and 48dp, but that is not confirmed by Google. — [kotlinlang ShapeDefaults.ExtraLargeIncreased](https://kotlinlang.org/api/compose-multiplatform/material3/androidx.compose.material3/-shape-defaults/-extra-large-increased.html); [ExtraExtraLarge](https://kotlinlang.org/api/compose-multiplatform/material3/androidx.compose.material3/-shape-defaults/-extra-extra-large.html)
- Compose `MotionScheme` has `standardMotionScheme()` and `expressiveMotionScheme()` with spatial and effects specs (e.g. `defaultSpatialSpec()`). Expressive is recommended for hero interactions. Android 36.1 added framework resources such as `config_motionExpressiveDefaultSpatialStiffness`. — [Compose MotionScheme](https://developer.android.com/reference/kotlin/androidx/compose/material3/MotionScheme); [Android 36.1 R.integer diff](https://developer.android.com/sdk/api_diff/36.1/changes/android.R.integer)
- A third-party M3E package uses expressive spatial default stiffness 380 and damping ratio 0.8. This is not an official Google figure. — [m3e_slider M3EMotion](https://pub.dev/documentation/m3e_slider/0.0.2/common_m3e_common/M3EMotion-class.html)
- M3 easing per Material Components Android:
  - standard = `cubic-bezier(0.2, 0, 0, 1)`
  - emphasized decelerate = `(0.05, 0.7, 0.1, 1)`
  - emphasized accelerate = `(0.3, 0, 0.8, 0.15)`
  - Duration tokens run from Short1 = 50ms to ExtraLong4 = 1000ms.

  — [MDC-Android Motion.md](https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md) (search summary)

### Inferences
- **Porting the variant table to OKLCH, no dependency.** Replace HCT chroma with OKLCH chroma, normalised to "fraction of in-gamut max at that L and H". A rough HCT→OKLCH chroma ratio is HCT 36 ≈ "medium-low", HCT 200 ≈ "max". Keep the hue-offset logic verbatim; the rotation tables above are small and Apache-2.0. Example recipes:
  - tonalSpot: primary c ≈ 35–45% of max
  - vibrant: primary at 100% of max
  - expressive: primary hue = seed + 240°, secondary/tertiary from the rotation table
  - fidelity: keep the seed's own L and C
  - monochrome: c = 0
  - neutral: c ≈ 0.01–0.02 for everything

  This gives Inceptor about nine colour strategies from one seed, beyond today's hue-only rotation.
- **Copy the contrast curves, not the HCT engine.**
  1. Pick each role's starting lightness.
  2. Check the WCAG 2 ratio against its paired background.
  3. If the pair misses its target, move L away from the background until it passes.

  Target ladder: on-colours 4.5 / 7 / 11 (normal / medium / high); container text 3 / 4.5 / 7 (for large text and UI); on-background 3. This is Material's approach, re-implemented in about 40 lines.
- **Dark-mode elevation.** Use tonal surface steps instead of shadows: surfaces get lighter as they rise. Shadows are nearly invisible on dark backgrounds. Base dark surfaces around OKLCH L 0.15–0.20, then add about 0.02–0.04 L per elevation step (my estimate, not from a source).
- **Why `@material/material-color-utilities` is not needed.** The useful parts are the recipe numbers and the contrast-curve logic. The package is a legitimate small Apache-2.0 option if exact Material parity is ever wanted.

### Gaps
- I did not obtain the official numbers for the SPEC_2025 variants or the per-role tone table (it is an image in the doc).
- I did not get official Google stiffness/damping values for M3 Expressive spring tokens. Only a third-party value (380 / 0.8) was found, and m3.material.io pages did not render to text.
- The official M3 Expressive corner-radius values (32/48dp) are unconfirmed, and the full 35-shape list was not retrieved.
- Recipes for neutral, monochrome, rainbow, fruitSalad, fidelity and content (chroma numbers) were not fetched. Only tonalSpot, vibrant and expressive were.

---

## 3. Contrast-driven palettes: Radix 12-step scales, Radix Themes, Adobe Leonardo, APCA vs WCAG 2 / WCAG 3, OKLCH gamut mapping, Evil Martians Harmonizer

### Takeaway
The robust pattern across Radix, Leonardo and Harmonizer is to fix the step semantics first (what each step is for), then solve each step's lightness against a contrast target, then fit chroma to the gamut. Use WCAG 2.x ratios as the compliance gate. WCAG 3 has no chosen contrast algorithm and is years away, and APCA was removed from the drafts in 2023. APCA Lc can be an optional secondary check for perceptual tuning.

### Cited Findings
- **Radix 12-step semantics:**
  1. App background
  2. Subtle background (cards, sidebars, code blocks)
  3. UI element background
  4. Hover
  5. Active/selected
  6. Subtle borders (non-interactive)
  7. UI element border (interactive)
  8. Stronger border and focus ring
  9. Solid background (most saturated)
  10. Solid hover
  11. Low-contrast text
  12. High-contrast text

  Steps 11 and 12 are guaranteed to reach APCA Lc 60 and Lc 90 on step 2 of the same scale. Most step-9 colours take white text, but Sky, Mint, Lime, Yellow and Amber take dark text on steps 9–10.

  — [Radix Colors: understanding the scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)
- **Radix Themes `<Theme>` props:**
  - `accentColor` (26 accents, default indigo)
  - `grayColor`: `auto` (default) or Gray / Mauve / Slate / Sage / Olive / Sand
  - `appearance`: inherit / light / dark
  - `panelBackground`: solid / translucent (default translucent)
  - `radius`: none / small / medium / large / full (default medium)
  - `scaling`: 90 / 95 / 100 / 105 / 110% (default 100%)
  - `hasBackground`

  `grayColor: auto` "automatically" pairs a complementary tinted gray, but the mapping table isn't documented on that page. Every colour has alpha variants (`--red-a1…a12`) tuned to match the solids over the page background. A custom palette tool generates a scale "based just on a couple reference colors".

  — [Radix Themes Theme](https://www.radix-ui.com/themes/docs/components/theme); [Radix Themes color](https://www.radix-ui.com/themes/docs/theme/color)
- **Adobe Leonardo** (`@adobe/leonardo-contrast-colors`):
  - A `Color` has `colorKeys` that are interpolated into a lightness scale, a `colorspace` (LCH, LAB, CAM02, HSL, HSLuv, HSV, RGB), target `ratios` (array or named object) and optional `smooth`.
  - A `Theme` needs exactly one `BackgroundColor` and takes global `lightness` (0–100), `contrast` (a ratio multiplier, default 1) and `saturation` (0–100).
  - It outputs a colour at each target ratio, which is usually slightly above the target because of RGB quantisation.
  - It is built on chroma.js.
  — [Leonardo README 1.1.0](https://cdn.jsdelivr.net/npm/@adobe/leonardo-contrast-colors@1.1.0/README.md)
- Leonardo's type declarations include `formula` (default `'wcag2'`) and `output` options. Typical examples use ratios [2, 3, 4.5, 8] for grays and [3, 4.5] for accents. — [leonardo index.d.ts / npm](https://npmjs.com/package/@adobe/leonardo-contrast-colors) (search summary)
- **WCAG 3 status:**
  - The 8 Apr 2026 Editor's Draft says "The contrast algorithm used in WCAG 3 is yet to be determined."
  - APCA was marked for removal in early 2023 for lack of working-group support and dropped from the July 2023 draft.
  - WCAG 3 is years away, "perhaps 2030 at the earliest".
  - Roselli advises meeting WCAG 2 ratios, and documenting any APCA-only choices that fail WCAG 2 because of legal risk.

  — [Adrian Roselli, "WCAG3 Contrast as of April 2026"](https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html)
- The W3C published a WCAG 3 Working Draft for review in March 2026 and a WCAG 3 explainer (Draft Note) on 10 Sep 2026. Items have "Developing" vs "Exploratory" status. — [W3C WAI news 2026-03-03](https://www.w3.org/WAI/news/2026-03-03/wcag3); [WCAG 3 explainer DNOTE 2026-09-10](https://www.w3.org/TR/2026/DNOTE-wcag-3.0-explainer-20260910/)
- The AG WG's 2026 activity shows an open issue on APCA and "too much contrast" and mentions an alternative, "DPS Contrast". — [AG WG activity 2026](https://www.w3.org/groups/wg/ag/activity/2026/) (search summary)
- The commonly quoted "Lc 75 body / 60 / 45" tiers come from blogs, not from any W3C normative text. — [search finding re InkBot Design vs W3C](https://inkbotdesign.com/?p=336607)
- **OKLCH (Evil Martians, 2025-09-17):**
  - L is perceived lightness. You can derive states by changing only L (`oklch(from var(--accent) calc(l + 0.1) c h)`) and siblings by changing only H.
  - "Every hue has a different maximum chroma." Chroma stays below about 0.37 for both sRGB and P3.
  - Serve sRGB-safe values by default and override inside `@media (color-gamut: p3)`.
  - Clipping is fast but can shift hue. Reducing chroma in OKLCH preserves hue, and CSS Color 4 requires the OKLCH method.
  - At the time of writing, Chrome and Safari still clipped, so the article recommends shipping explicit sRGB and P3 values.
  - OKLCH avoids LCH's blue→purple shift in the 270–330 hue range.

  — [Evil Martians, OKLCH in CSS](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)
- CSS Color 4 (Candidate Recommendation Draft, 1 Dec 2026) defines gamut-mapping methods in §14: clipping, MINDE, "Binary Search Gamut Mapping with Local MINDE", EdgeSeeker and Ray Trace. — [CSS Color 4](https://www.w3.org/TR/css-color-4/#gamut-mapping)
- **Evil Martians tools:**
  - Harmonizer generates palettes with "consistent chroma and contrast across all levels and hues" using OKLCH and APCA. Text contrast stays fixed within a level when the hue changes. It ships as a web tool and a Figma plugin.
  - Harmony is a prebuilt CSS palette with equal contrast within lightness groups.
  - `apcach` is a related library.

  — [Harmonizer](https://evilmartians.com/opensource/harmonizer); [@evilmartians/harmony](https://www.npmjs.com/package/@evilmartians/harmony); [apcach](https://evilmartians.com/opensource/apcach)
- **Local computation** using the repo's own OKLCH→sRGB matrices, chroma 0.14 and chroma-reduction gamut mapping (script in session scratchpad, results reproducible):
  - White text reaches 4.5:1 on a solid only when OKLCH L ≤ about 0.55–0.585, depending on hue: about 0.55 for hues 150–210 and about 0.585 for hues 0 and 330.
  - Black text reaches 4.5:1 when L ≥ about the same values.
  - Neutral checks: L 0.556 vs white gives 4.73:1; L 0.6 vs white gives 3.95:1; L 0.145 vs white gives 19.8:1.
  - Maximum in-gamut sRGB chroma varies widely. At L 0.90 it is about 0.05–0.06 for reds, blues and purples but about 0.21 near hue 120 (yellow-green). At L 0.25 it is about 0.04–0.06 for most hues but 0.16 at hue 270.
  - Source: computed with the conversion matrices in `scripts/accent.mjs` (no web source).

### Inferences
- **Algorithm to implement** (plain ESM, about 150 LOC, reusing `accent.mjs` maths):
  1. Define role steps with semantics (Radix-like 12 steps, or shadcn's semantic roles).
  2. For each step, set a target: either a lightness band (backgrounds, borders) or a contrast ratio against the chosen surface (text, solids). Leonardo's idea.
  3. Binary-search L at fixed H and the desired C until WCAG2(fg, bg) ≥ target + 0.1 margin.
  4. Gamut-map by lowering C, keeping L and H (what `accent.mjs` already does; CSS Color 4's recommended family).
  5. Assert in tests, as `ux-contrast.test.ts` already does.
- **On-solid text needs no solver.** Any solid colour always has white or black at ≥ about 4.5:1. The crossover sits around L ≈ 0.55–0.585 in OKLCH. Pick whichever is higher; on-solid text is always solvable. The real constraints are tinted near-whites and near-blacks, and brand-tinted text on tinted surfaces.
- **Chroma should be relative, not absolute.** Use `c = k × maxChroma(L, H)` with k as the "vibrancy" axis. Otherwise yellows and greens at high L look neon and blues at low L clip, which is visible in the table above.
- **APCA as an optional secondary check.** It flags pairs that pass WCAG 2 but look weak, such as mid-grey on white at small sizes or white on orange. Ship it as a warning, never as the gate. Wide-gamut P3 overrides behind `@media (color-gamut: p3)` are a cheap "vibrancy" bonus for one or two loud accents. Contrast must be validated on the sRGB fallback.

### Gaps
- I did not retrieve the exact gamut-mapping algorithm parameters (binary-search JND of 0.02 ΔEOK, epsilon) from the CSS Color 4 text; the fetched excerpt was truncated.
- The Radix `grayColor: auto` mapping table and the Radix custom-palette algorithm are undocumented on the fetched pages.
- The APCA formula's licence (apca-w3 package) and current version were not checked. If you embed APCA code, verify the licence first.
- I don't know whether Chrome and Safari had switched from clipping to CSS Color 4 gamut mapping by late 2026; the Evil Martians claim is from Sep 2025.

---

## 4. Colour strategies beyond hue rotation, and keeping each one accessible

### Takeaway
Distinctiveness comes far more from strategy than from hue. The strategy decides how many hues there are, where chroma goes, how tinted the neutrals are, and whether the theme is light- or dark-first. Every strategy can be made safe by the same mechanism: text and UI colours are solved for contrast after the hues and chromas are chosen, and only surfaces and decoration are free.

### Cited Findings
- Material's variants show strategies as data, not code. All of these are a (hue offset, chroma) per palette:
  - tonalSpot: one hue, low chroma, tertiary +60°
  - vibrant: maximum primary chroma
  - expressive: primary +240° from the seed, neutrals +15°
  - monochrome: zero chroma
  - neutral: a "hint of chroma"
  - fidelity/content: the seed kept exactly, tertiary analogous
  - rainbow/fruitSalad: the seed hue doesn't appear at all

  — [Flutter DynamicSchemeVariant](https://api.flutter.dev/flutter/material/DynamicSchemeVariant.html); [scheme_expressive.js](https://cdn.jsdelivr.net/npm/@material/material-color-utilities@0.2.7/scheme/scheme_expressive.js)
- Tinted neutrals in practice:
  - Material gives neutrals the seed hue at chroma 6–10 (HCT), and Expressive shifts the neutral hue +15°.
  - Radix Themes ships six tinted grays (Mauve, Slate, Sage, Olive, Sand, plus pure Gray) and auto-pairs one with the accent.
  - shadcn's base colours now include Neutral, Stone, Zinc, Mauve, Olive, Mist and Taupe.

  — [scheme_tonal_spot.js](https://cdn.jsdelivr.net/npm/@material/material-color-utilities@0.2.7/scheme/scheme_tonal_spot.js); [Radix Themes color](https://www.radix-ui.com/themes/docs/theme/color); [shadcn theming](https://ui.shadcn.com/docs/theming)
- Fidelity and content keep the seed's own tone for primaryContainer and correct only contrast-critical roles. This is how to honour a "loud" brand colour safely. — [color_spec_2021.ts](https://github.com/material-foundation/material-color-utilities/blob/main/typescript/dynamiccolor/color_spec_2021.ts)
- Realtime Colors uses a 5-colour model (text, background, primary, secondary, accent). Its hero layout illustrates the 60-30-10 rule. You lock colours and press Randomize for the rest, within a chosen light or dark mode. — [Realtime Colors](https://realtimecolors.com/); [Realtime Colors randomization docs](https://www.realtimecolors.com/docs/randomization)
- OKLCH lets you derive a same-L, same-C sibling at any hue (`oklch(from var(--error) l c 140)`), which is the basis of analogous, complementary and triadic sets with equal perceived weight. — [Evil Martians](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)

### Inferences
- **Proposed `colorStrategy` axis.** Each value is a pure data recipe over (seed H, seed C). Neutral hue and chroma are listed separately because they drive "temperature" more than the accent does.

  | strategy | accent(s) | secondary / tertiary | neutrals | notes |
  |---|---|---|---|---|
  | `mono-accent` (current default) | seed H, C = 0.6×max | none (tints of the accent) | H = seed, C 0.005–0.012 | safest |
  | `monochrome` | seed H, C ≥ 0.12 only on CTAs | — | C = 0 (pure gray) | the accent is the only colour on the page: "one loud accent" |
  | `tinted-mono` | seed | — | H = seed, C 0.015–0.03 | whole UI "washed" in brand hue (Radix-style tinted gray) |
  | `analogous` | seed | ±25–40° at same L, C×0.8 | H = seed+15°, C 0.01 | calm |
  | `complementary` | seed | +180° used only for highlights / badges, C×0.7 | seed-tinted | energetic; keep the complement ≤10% of area (60-30-10) |
  | `split` | seed | +150° and +210° | low C | playful |
  | `expressive` | seed+240° (MCU) | MCU rotation tables | +15° | "surprising" brand mapping |
  | `vibrant` | C = 1.0×max (P3 override) | +rotations 10–35° (MCU vibrant table) | C 0.01–0.02 | marketing / consumer |
  | `muted / earthy` | C = 0.3×max, warm-shifted neutrals (H 60–90) | — | Sand/Taupe-like | editorial |
  | `dark-first` | as any of the above, but default appearance = dark, surfaces L 0.15–0.22, accent L raised to 0.70–0.80 | — | — | dev-tool / gaming look |

- **Guardrail per strategy, all the same code path.**
  1. Background surfaces are chosen by lightness band (light: L 0.97–1.0; dark: L 0.14–0.22).
  2. Text roles are solved to ≥ 4.5:1 for body and ≥ 3:1 for large text and UI against every surface they can sit on.
  3. Borders that are the only affordance of a control are solved to ≥ 3:1 (WCAG 1.4.11).
  4. Decorative hues (charts, highlights, gradients) are free, but any text on them is solved.
  5. Test every generated theme × appearance × contrast level in CI, extending `ux-contrast.test.ts`.
- **Chart colours.** Rotate H in equal OKLCH steps at equal L and C (≥ 3:1 against the surface for marks). This prevents one series dominating, which HSL rotation can't do.
- **Neutral temperature is the highest-leverage, lowest-risk knob.** Tinted neutrals at C ≤ 0.03 are in gamut at every L (computed table: minimum max-chroma about 0.04 at L 0.25). They shift the overall mood a lot and barely move contrast (keep a 0.1 margin in solving).

### Gaps
- No primary sources were found for Khroma's or Coolors' generation algorithms. The 60-30-10 rule is a design heuristic; I found no empirical study.
- I found no published research measuring perceived "distinctness" between procedurally generated themes.

---

## 5. Typography: modular scales, fluid type (Utopia), variable-font axes, OFL families, pairing, measure and leading, metric-matched fallbacks

### Takeaway
Type contributes the most identity per parameter: a font pair, a scale ratio and a few axis settings. Utopia's method (interpolate between a small-screen scale and a large-screen scale with `clamp()`) is a short formula in plain JS. Guardrails: body ≥ 16px, line-height ≥ 1.5 for body, measure ≤ about 75–80ch, and fallback-metric overrides to avoid CLS. The repo already has `scripts/font-fallbacks.mjs`.

### Cited Findings
- **Utopia method.** Define a type scale at a minimum viewport (example: 1.2 ratio at 320px) and one at a maximum viewport (1.333 at 1500px), then interpolate. Steps are semantic ("H2 is always step 4") and no breakpoints are needed. Site defaults encoded in its links are 360px / 18px / 1.2 → 1240px / 20px / 1.25. The space links encode multipliers 0.75, 0.5, 0.25 and 1.5, 2, 3, 4, 6. — [Utopia: designing with fluid type scales](https://utopia.fyi/blog/designing-with-fluid-type-scales/)
- **Utopia clamp maths:**
  - slope = (maxSize − minSize) / (maxWidth − minWidth)
  - intercept = −minWidth × slope + minSize
  - `font-size: clamp(minSize rem, intercept rem + slope×100 vw, maxSize rem)`
  - Example: 1→2rem over 320→1440px gives `clamp(1rem, 0.7143rem + 1.4286vw, 2rem)`.
  - Warning: clamp can affect maximum size under user text zoom, so test before production.

  — [Utopia: clamp](https://utopia.fyi/blog/clamp/)
- **Fontsource variable imports:**
  - Standard axes are `wght`, `wdth`, `slnt`, `opsz` and `ital` (via `standard.css`).
  - `full.css` imports all axes, including custom ones.
  - Some custom axes import individually (e.g. `grad.css`, `ytuc.css`).
  - The docs are somewhat inconsistent on combining axis imports.

  — [Fontsource variable fonts](https://fontsource.org/docs/getting-started/variable)
- Fraunces is a variable font with four axes: `wght`, `opsz`, `SOFT` (softness) and `WONK` (wonky). — [googlefonts/fraunces](https://github.com/googlefonts/fraunces); [Fontsource Fraunces](https://fontsource.org/fonts/fraunces/about)
- **Fallback metric overrides:**
  - `size-adjust` scales a fallback face. Combined with `ascent-override`, `descent-override` and `line-gap-override` it can make two fonts match horizontally and vertically, which cuts font-swap layout shift.
  - Formulas: ascent-override = ascent / unitsPerEm, and the same for descent; divide by size-adjust when it is used.
  - Support at the time of the snapshot: metric overrides in Chromium 87+ and Firefox 89+, not in Safari; `size-adjust` in Safari 17.

  — [Chrome: improved font fallbacks](https://developer.chrome.com/blog/font-fallbacks); [web.dev: CSS size-adjust](https://web.dev/articles/css-size-adjust)
- **Fontjoy pairing.** A neural net trained on images of about 1,883 Google Fonts produces a feature vector per font. Pairs are picked to "share an overarching theme yet have a pleasing contrast", with the body font's legibility as a secondary factor. — [Fontjoy: how it works](https://fontjoy.com/pairing/); [Fontjoy GitHub](https://github.com/nullnotfound/fontjoy)
- **WCAG bounds on type:**
  - SC 1.4.12 Text Spacing (AA): content must survive line-height 1.5×, paragraph spacing 2×, letter spacing 0.12em and word spacing 0.16em.
  - SC 1.4.8 Visual Presentation (AAA): lines ≤ 80 characters and line spacing ≥ 1.5.
  - SC 1.4.4 Resize Text (AA): text must scale to 200%.

  — [Understanding SC 1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html); [Understanding SC 1.4.8](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html); [Understanding SC 1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)

### Inferences
- **Proposed `type` axis = (pair, scale, voice).**
  - **pair:** a curated list of OFL pairs on Fontsource, e.g. a display serif with a grotesk text face (Fraunces + Hanken Grotesk is today's look).
    - The other candidate families are commonly available as `@fontsource-variable/*` packages. I have not verified their axes or licences here.
    - Display: Fraunces, Bricolage Grotesque, Instrument Serif (static), Playfair Display, Space Grotesk, Syne, Unbounded.
    - Text: Inter, Hanken Grotesk, Source Sans 3, IBM Plex Sans, Public Sans, Literata, Newsreader.
    - Mono: JetBrains Mono, IBM Plex Mono, Geist Mono.
    - Curate about 6–10 pairs, each with tested metric-fallback numbers from `font-fallbacks.mjs`, rather than letting pairs be generated freely.
  - **scale:** a minimum ratio of 1.125–1.2 at 360px and a maximum of 1.2–1.333 at 1240px for apps and docs. For marketing "looks", allow a maximum of 1.333–1.5. Above 1.5, h1 gets huge on desktop and multi-line headings break, so cap 1.618 to display-only steps.
  - **voice:** variable-axis presets, e.g. Fraunces `SOFT` 0/50/100 and `WONK` 0/1, heading `wght` 600–800, `opsz` auto, uppercase eyebrow tracking 0.08–0.12em, display letter-spacing −0.01 to −0.03em. Variable axes add personality with no extra font files.
- **Guardrails to test:**
  - Body text size ≥ 1rem.
  - Body line-height 1.5–1.7; headings 1.05–1.25.
  - `max-width` ≤ 70–75ch on prose containers.
  - Fluid max/min ≤ about 2× per step, which keeps zoom honest per Utopia's warning.
  - Every font has a `size-adjust` fallback.
  - No text below 4.5:1, including the muted/secondary text roles.
- **Implementation:** a Utopia-style generator is about 30 lines of JS (formula above) emitting `--step--2 … --step-6` and `--space-3xs … --space-3xl` into `@theme`.

### Gaps
- I did not verify a published "max ≤ 2.5× min" rule for fluid type and WCAG 1.4.4; it is a commonly cited heuristic I couldn't source.
- I didn't confirm Fontsource availability, axes or OFL status for each suggested family, or the current Safari support for `ascent-override`.

---

## 6. Shape/radius, elevation/shadow, border weight, density/spacing, motion, texture

### Takeaway
These are the axes that make "looks" stop reading as siblings. Each reduces to one or two seeds plus a derivation rule:
- radius: a base value × multipliers
- shadows: a light-source ratio × elevation × colour-matched hue
- borders: width plus whether surfaces are separated by line or by shade
- density: base unit × scaling
- motion: a duration scale plus easing/spring and a reduced-motion fallback
- texture: grain/gradient opacity

### Cited Findings
- **Radius (shadcn).** One `--radius` (default 0.625rem) derives the rest: sm = ×0.6, md = ×0.8, lg = ×1, xl = ×1.4, 2xl = ×1.8, 3xl = ×2.2, 4xl = ×2.6. Tokens are mapped into Tailwind v4 via `@theme inline` (`--color-primary: var(--primary)`), and dark values sit under `.dark`. — [shadcn theming](https://ui.shadcn.com/docs/theming)
- **Radius and scaling (Radix Themes, AntD).** Radix radius is none / small / medium / large / full and scaling is 90–110%. AntD seeds `borderRadius` (default 6), and its algorithm derives several radii from it. — [Radix Theme](https://www.radix-ui.com/themes/docs/components/theme); [Ant Design customize theme](https://ant.design/docs/react/customize-theme)
- **Shadows (Josh W. Comeau):**
  - Use one light source for every shadow, with a consistent offset ratio (vertical = 2× horizontal).
  - Higher elevation means larger offset and blur and lower opacity.
  - Layer several shadows:
    - low: `0.5px 1px 1px` α0.7
    - medium: `1px 2px 2px`, `2px 4px 4px`, `3px 6px 6px` at α0.333
    - high: `1px 2px 2px` … `16px 32px 32px` at α0.2
  - Match the shadow colour to the background hue (`--shadow-color: 220deg 60% 50%`) instead of black.
  - Don't animate layered shadows.
  - `filter: drop-shadow` can be GPU-accelerated but has a Safari input-lag issue.

  — [Josh Comeau, Designing beautiful shadows](https://www.joshwcomeau.com/css/designing-shadows/)
- **Dark-mode elevation.** M2 used a white overlay of (4.5·ln(e+1)+2)%. M3 replaced overlays with tonal surface containers. — [Flutter ElevationOverlay](https://api.flutter.dev/flutter/material/ElevationOverlay/overlayColor.html); [Android elevation package](https://developer.android.com/reference/com/google/android/material/elevation/package-summary?authuser=0)
- **Borders.** AntD seeds are `lineWidth` (1) and `lineType` (solid). A `wireframe` seed switches components to a bordered, V4-style "wireframe" look. — [Ant Design customize theme](https://ant.design/docs/react/customize-theme)
- **Density.** AntD seeds `sizeUnit` (4), `sizeStep` (4), `controlHeight` (32) and `fontSize` (14). `compactAlgorithm` uses sizeStep 2 instead of 4, and algorithms compose (`[darkAlgorithm, compactAlgorithm]`). shadcn's "Nova" and "Mira" styles are compact/dense and "Maia" uses generous spacing. — [Ant Design customize theme](https://ant.design/docs/react/customize-theme); [shadcn create changelog](https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create)
- **Target size.** WCAG 2.2 SC 2.5.8 Target Size (Minimum, AA) requires pointer targets of at least 24×24 CSS px, with exceptions. — [Understanding SC 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- **Motion:**
  - M3 standard easing is `cubic-bezier(0.2,0,0,1)`. Emphasized decelerate is `(0.05,0.7,0.1,1)` and emphasized accelerate is `(0.3,0,0.8,0.15)`. Durations run from 50ms to 1000ms.
  - Compose offers standard and expressive spring `MotionScheme`s.
  - AntD has a `motion: false` seed to disable animation.

  — [MDC-Android Motion.md](https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md); [Compose MotionScheme](https://developer.android.com/reference/kotlin/androidx/compose/material3/MotionScheme); [Ant Design](https://ant.design/docs/react/customize-theme)
- **Motion accessibility.** WCAG 2.2 SC 2.3.3 Animation from Interactions (AAA) lets users disable non-essential motion triggered by interaction. SC 2.2.2 Pause, Stop, Hide (A) covers auto-moving content lasting over 5s. — [Understanding SC 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html); [Understanding SC 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- **Texture:**
  - Grain is usually an SVG `feTurbulence` `fractalNoise` filter inlined as a data-URI `background-image` on a fixed, `pointer-events:none` pseudo-element at low opacity, with a colour matrix to desaturate.
  - It costs no network requests, but more octaves mean more computation.
  - There is a WebKit bug about grain-filter performance, and no benchmarks were found.

  — [freeCodeCamp: grainy CSS backgrounds](https://www.freecodecamp.org/news/grainy-css-backgrounds-using-svg-filters/); [Frontend Masters: grainy gradients](https://frontendmasters.com/blog/grainy-gradients/); [WebKit bug 287982](https://bugs.webkit.org/show_bug.cgi?id=287982)

### Inferences
Recommended axes and safe ranges, all emitted as CSS custom properties consumed by `@theme`.

- **`shape`**
  - Seed: `--radius` ∈ {0, 0.25, 0.5, 0.625, 0.875, 1.25}rem, plus a `pill` flag that sets buttons and badges to 9999px.
  - Keep the shadcn multipliers so every component scales together.
  - Optional `--radius-ratio-inner`: nested radius = outer − padding, so nested corners look concentric.
  - Guardrail: focus rings must follow the shape (`outline-offset` with `border-radius` inherit) and stay ≥ 2px at ≥ 3:1. Radius has no contrast risk.
- **`depth`** (elevation language), one of:
  - `flat`: no shadows; separation by surface L steps of 0.02–0.04 and 1px borders.
  - `bordered/wireframe`: AntD-style 1–2px borders, no shadows.
  - `soft`: Comeau layered shadows tinted with the brand H at low C.
  - `crisp/brutal`: a hard offset shadow `4px 4px 0 var(--foreground)` and a 2px border.
  - `glass`: translucent panels with `backdrop-filter`, Radix `panelBackground: translucent`. This is the costliest. Gate it behind a solid fallback; for contrast, test text against the worst-case backdrop or force an opaque panel under text.

  Shadow formula in JS: for level n of 1–5, layers i = 0..n with offset (0.5·2^i, 1·2^i) px, blur = offset·y, α = 0.7/(n+1)·k. Colour is `oklch(from var(--bg) calc(l*0.5) min(c, 0.04) h / α)`.

  Dark mode: halve shadow alpha or drop it and raise surface L per level (+0.02–0.03 L). Guardrail: elevation must never be the only cue for interactivity.
- **`stroke`**
  - Width 1px (default), 1.5px or 2px.
  - Interactive-control borders solved to ≥ 3:1 against adjacent colours when the border is the only boundary (WCAG 1.4.11). Decorative separators can be lower (Radix step 6 vs 7/8).
- **`density`**
  - Base unit 4px.
  - Scale factor ∈ {0.875 compact, 1 default, 1.125 comfortable}, applied to the spacing and control-height tokens. Radix's 90–110% range is the proven band.
  - Control heights: compact 32px, default 36–40px, comfortable 44px.
  - Guardrail: targets ≥ 24×24 CSS px always (WCAG 2.5.8). Keep about 44px for touch-primary CTAs. Never scale body text below 16px.
- **`motion`**, one of:
  - `calm`: 120–200ms, standard ease.
  - `standard`: 150–300ms, M3 standard / emphasized.
  - `lively`: spring-based. Pre-compute a damped spring (e.g. damping ratio 0.6–0.8) into a CSS `linear()` easing string with about 20–40 sample points in plain JS, plus `motion/react` spring params for islands.
  - `none`.

  Guardrails:
  - Wrap every non-essential transform in `@media (prefers-reduced-motion: no-preference)`, or in reduce mode map all durations to 0–1ms (or a cross-fade only).
  - No parallax or auto-play over 5s without controls.
  - Durations > 500ms only for page-level transitions.
- **`texture`**, one of:
  - `none`.
  - `grain`: SVG noise, opacity 0.03–0.08, `mix-blend-mode` overlay/soft-light.
  - `gradient-mesh`: 2–3 radial gradients from accent and analogous hues at low C.
  - `pattern`: dots/grid via `background-image: radial-gradient` / `linear-gradient` at 4–8% alpha.

  Guardrails:
  - Never under body text without an opaque or near-opaque text surface.
  - Measure contrast against the extreme pixel values of the texture.
  - Use `position: fixed` and `pointer-events: none` with one layer, and avoid animating filter textures.
  - Disable heavy textures under `prefers-reduced-transparency` / `prefers-contrast: more`.

### Gaps
- I didn't find benchmarks quantifying the paint cost of SVG grain vs PNG grain or of layered shadows.
- I didn't verify current browser support for CSS `linear()` easing or for `prefers-reduced-transparency`. Check them before relying on either.
- I found no official M3 Expressive spring constants (see §2).

---

## 7. How shadcn/ui, tweakcn, Radix Themes, Chakra, Park UI/Panda, MUI and Ant Design parameterise "look" with few seeds, and which seed set gives the most diversity

### Takeaway
Mature systems converge on roughly the same 6–8 seeds:
- accent colour
- gray/neutral choice
- appearance
- radius
- scaling/density
- font(s)
- border/line weight (or a "wireframe" switch)
- motion on/off

Then they run derivation "algorithms" over the seeds. shadcn's "styles" (Vega/Nova/Maia/Lyra/Mira) show that the strongest perceived differences come from spacing/density, radius and font, not colour. AntD's composable algorithms (dark + compact) are the cleanest model for orthogonal axes.

### Cited Findings
- **Ant Design (v6 docs, changelog 6.7.2).** The token chain is Seed → Map → Alias:
  - Seeds include `colorPrimary`, `colorBgBase`, `colorTextBase`, status colours, `borderRadius`, `fontSize`, `fontFamily`, `sizeUnit`, `sizeStep`, `lineWidth`, `lineType`, `controlHeight`, `wireframe` and `motion`.
  - Algorithms (`defaultAlgorithm`, `darkAlgorithm`, `compactAlgorithm`, or a custom `(seed) => map`) derive map tokens and compose as arrays.
  - Each component has its own tokens (opt-in algorithm since 5.8).
  - A `cssVar` option emits CSS custom properties, and `zeroRuntime` (6.0) uses static CSS.

  — [Ant Design customize theme](https://ant.design/docs/react/customize-theme)
- **shadcn/ui:**
  - Semantic CSS variable roles: background/foreground, card, popover, primary, secondary, muted, accent, destructive, border, input, ring, chart-1…5, sidebar-*.
  - A single `--radius` with derived multipliers.
  - Base colours: Neutral, Stone, Zinc, Mauve, Olive, Mist, Taupe.
  - The sample `components.json` uses `"style": "base-nova"`.

  — [shadcn theming](https://ui.shadcn.com/docs/theming)
- **shadcn create (Dec 2025).** `npx shadcn create` lets you pick component library (Radix/Base UI), style, base colour, theme, icons and fonts. It "rewrites the component code" to match. The styles:
  - Vega: classic
  - Nova: reduced padding and margins, compact
  - Maia: soft, rounded, generous spacing
  - Lyra: boxy and sharp, pairs well with mono fonts
  - Mira: dense

  — [shadcn changelog 2025-12 shadcn create](https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create)
- Later shadcn additions: Luma (Mar 2026); React Aria usable with Vega, Nova, Maia, Lyra, Mira, Luma, Rhea and Sera. A July 2026 changelog says Base UI became the default component library. — [shadcn changelog 2026-03 luma](https://ui.shadcn.com/docs/changelog/2026-03-luma); [shadcn changelog 2026-07 react-aria](https://ui.shadcn.com/docs/changelog/2026-07-react-aria) (search summary); [shadcnblocks on styles](https://www.shadcnblocks.com/blog/shadcn-component-styles-vega-nova-maia-lyra-mira)
- **tweakcn** is a visual theme editor for Tailwind/shadcn that edits colours, type and layout with live preview, starts from presets and exports Tailwind v3/v4 CSS variables. — [tweakcn GitHub](https://github.com/jnsahaj/tweakcn); [tailkits on tweakcn](https://tailkits.com/tools/tweakcn/)
- **Radix Themes** seeds are accentColor, grayColor (auto-paired), appearance, panelBackground (solid/translucent), radius (5 values) and scaling (90–110%). — [Radix Theme](https://www.radix-ui.com/themes/docs/components/theme)

### Inferences
- **Most diversity per parameter**, ranked by my judgement from the evidence above:
  1. Font pair
  2. Density/scaling
  3. Radius
  4. Depth language (flat / bordered / shadowed / brutal / glass)
  5. Colour strategy and neutral temperature
  6. Accent hue
  7. Motion personality
  8. Texture

  Inceptor today varies mostly #6 (hue) and a bit of #1, which explains "siblings". shadcn's styles and Radix's props deliberately vary #2–#4.
- **Copy AntD's composable algorithms.** Implement each axis as a pure function `(tokens, axisValue) => tokens`, applied in a fixed order: colour → type → shape → depth → stroke → density → motion → texture → contrast-repair. The final "contrast-repair" pass is the guardrail. It re-solves any text or border role that fails, mirroring MCU's contrast curves. The resolver `resolutionOrder` (DTCG) is the declarative twin of this pipeline.
- **Named "looks" become presets over the axes**, like shadcn styles. Examples:
  - `editorial` = serif display + tinted-mono + radius 0.25 + bordered + calm + grain
  - `studio` = grotesk + vibrant + radius 1.0 + soft shadows + lively
  - `terminal` = mono + monochrome-loud + radius 0 + brutal + compact + none

  A random "surprise me" can sample axes independently but must keep the preset-compatibility rules, e.g. glass not with grain, and brutal not with pill.

### Gaps
- Chakra UI v3 (recipes, slot recipes, semantic tokens), Park UI / Panda CSS presets, and MUI (`createTheme`, CSS-variables theming, `colorSchemes`) were not researched in this pass because of the tool budget. No cited facts about them are included.
- I did not retrieve tweakcn's exact exported variable list (e.g. shadow, letter-spacing or spacing variables).
- The mechanism by which shadcn styles rewrite component classes (registry transform vs CSS) is not documented on the fetched page.

---

## 8. Procedural / generative theme tools (Huemint, Khroma, Coolors, Realtime Colors, Fontjoy): their methods

### Takeaway
The only tool with a well-documented method is Huemint. It conditions generation on a contrast graph: an n×n matrix of required pairwise contrasts between ordered roles (background → foreground → accents). Its simplest baseline is: sample from a designer-colour distribution, then keep the top 1% matching the target contrasts. That baseline is easy to reproduce in plain JS with WCAG ratios in place of ΔE, and it is the right model for a "surprise me" generator with an accessibility guarantee.

### Cited Findings
- **Huemint:**
  - Input is an n×n adjacency matrix of target contrasts (ΔE, 0–100, where 0 = no constraint) over nodes in canonical background → foreground order.
  - Training data: about 1.2M flat-colour design thumbnails.
  - Models:
    - A random baseline that samples a designer-colour distribution, keeps the top 1% and scores by summed squared error.
    - A transformer over a 4096-token K-means colour codebook with top-p 0.8 and temperature 0–2.4 (default 1.2).
    - A DDPM diffusion model on a 12-pixel "image".
  - Colours can be locked by hex.

  — [Huemint: about](https://huemint.com/about/)
- **Realtime Colors** randomises only unlocked colours within the chosen light or dark mode over a 5-role model (text, background, primary, secondary, accent). — [Realtime Colors docs](https://www.realtimecolors.com/docs/randomization)
- **Fontjoy** finds pairs in a learned font-embedding space, aiming for shared theme with contrast. — [Fontjoy](https://fontjoy.com/pairing/)

### Inferences
- **Plain-JS "surprise me" generator, Huemint-baseline style:**
  1. Sample each axis from a weighted distribution: curated font pairs, strategy, radius, etc.
  2. Sample the seed colour from a "designer" prior, e.g. OKLCH C 0.08–0.2, L 0.45–0.7, H uniform. Optionally avoid the muddy region (dark yellows, about H 90–110 at L < 0.5).
  3. Derive the full token set through the axis pipeline.
  4. Score: the hard constraints (all contrast pairs ≥ targets, targets ≥ 24px, body ≥ 16px) must pass. The soft score rewards distance from the template's default theme and from the other looks.
  5. Keep the best of N candidates. Seed the PRNG from the project name so `init` is reproducible.

  This needs no ML and no dependencies.
- **Measuring distinctness.** For the roadmap's "siblings" problem, compute a "DNA distance" as a weighted sum over axes: 1 if categorical values differ, normalised difference for numeric axes. Require a minimum distance between shipped looks.

### Gaps
- No primary technical documentation was found for Khroma (reportedly a personalised neural model trained on user-liked colours) or Coolors (random generation with locks). Treat their methods as unknown.
- Fontjoy's current maintenance status is unknown.

---

## 9. Synthesis: recommended design-DNA axes, safe ranges, guardrails, and what to build in plain ESM

### Takeaway
Use about eight independent axes, each a small enum with numeric parameters, combined by a composable derivation pipeline and closed by a contrast-repair pass. Output is CSS custom properties consumed by Tailwind v4 `@theme inline`, plus optional DTCG `.tokens.json` and `.resolver.json`. Everything fits in dependency-free ESM by extending `scripts/accent.mjs` (OKLCH↔sRGB, gamut mapping and WCAG maths are already there). Ranges below are grounded in the cited systems and local computation; the specific numbers are recommendations, not standards.

### Cited Findings
- Seed sets in the wild are about 6–8 parameters: Radix (accent, gray, appearance, panelBackground, radius, scaling) and AntD (colorPrimary, bg/text base, borderRadius, fontSize, sizeUnit/sizeStep, lineWidth, wireframe, motion). — [Radix Theme](https://www.radix-ui.com/themes/docs/components/theme); [Ant Design](https://ant.design/docs/react/customize-theme)
- Contrast gate: WCAG 2.x ratios (WCAG 3 algorithm undetermined, years away). Radix's guarantees (Lc 60 / Lc 90 for steps 11 / 12) show APCA used as a design-quality target, not a legal one. — [Roselli 2026](https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html); [Radix scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)
- Contrast-ladder precedent: MCU contrast curves (4.5 / 7 / 11 / 21 and 3 / 4.5 / 7 / 11) keyed by a contrast level. — [color_spec_2021.ts](https://github.com/material-foundation/material-color-utilities/blob/main/typescript/dynamiccolor/color_spec_2021.ts)
- Local computation (repo maths): the white-text-on-solid 4.5:1 threshold is OKLCH L ≲ 0.55–0.585 across hues at C 0.14. In-gamut chroma is very hue-dependent, e.g. about 0.05 at L 0.9 for blue vs about 0.21 for yellow-green. — computed with `scripts/accent.mjs` matrices (no web source)

### Inferences

**Axes, values and guardrails** (all recommendations):

| Axis | Values (enum / range) | Emits | Guardrail (tested) |
|---|---|---|---|
| `color.seed` | any hex → OKLCH H (C, L optional by strategy) | — | — |
| `color.strategy` | mono-accent, monochrome, tinted-mono, analogous, complementary, split, expressive (MCU +240° / rotation table), vibrant, muted, fidelity | `--primary`, `--secondary`, `--accent`, `--chart-1..5`, `--highlight` | text roles ≥ 4.5:1, large text / UI ≥ 3:1 on every surface they meet; solved by L binary search; chroma relative to gamut max |
| `color.vibrancy` | k ∈ [0.3, 1.0] × maxChroma(L,H); P3 override optional | chroma | contrast checked on the sRGB fallback |
| `color.neutral` | hue = seed / seed+15° / warm (H≈70) / cool (H≈250); C ∈ [0, 0.03] | `--background`, `--muted`, `--border`, `--card` | always in gamut at C ≤ 0.03 (computed); muted text ≥ 4.5:1 |
| `appearance` | light-first / dark-first (both always generated) | `.dark` block | dark surfaces L 0.14–0.22; accent L raised to ≥ 0.65 for text-on-dark |
| `contrast` | standard / high (MCU-style ladder 4.5→7, 3→4.5) | `[data-contrast=more]` or `@media (prefers-contrast: more)` | high mode: all text ≥ 7:1, borders ≥ 4.5:1 |
| `type.pair` | 6–10 curated OFL pairs (display + text + mono) | `--font-display`, `--font-sans`, `--font-mono` + fallback `@font-face` with size-adjust / ascent-override | every family has a metric-matched fallback; body ≥ 16px |
| `type.scale` | min ratio 1.125–1.2 @360px → max 1.2–1.5 @1240px (Utopia clamp) | `--text-step--2..6` | body line-height 1.5–1.7; prose ≤ 75ch; per-step max/min ≤ ~2× |
| `type.voice` | heading wght 500–800; tracking −0.03…0 em display, +0.08…0.12 em eyebrows; variable custom axes (e.g. Fraunces SOFT / WONK) | font-variation-settings vars | survives WCAG 1.4.12 overrides (no fixed heights / clipping) |
| `shape` | `--radius` ∈ {0, .25, .5, .625, .875, 1.25}rem + pill flag; shadcn multipliers | `--radius-*` | focus ring ≥ 2px, ≥ 3:1, follows shape |
| `depth` | flat / bordered / soft (layered, hue-tinted) / brutal (hard offset) / glass | `--shadow-1..5`, `--surface-1..3` | never the only interactivity cue; glass has an opaque fallback; dark mode uses surface-L steps |
| `stroke` | 1 / 1.5 / 2px; separator vs control border distinction | `--border-width`, `--border-strong` | control boundaries ≥ 3:1 (WCAG 1.4.11) |
| `density` | 0.875 / 1 / 1.125 × 4px base; control height 32 / 36–40 / 44px | `--spacing`, `--control-h` | targets ≥ 24px (WCAG 2.5.8); CTA ≈ 44px; text never scaled below 16px |
| `motion` | none / calm (120–200ms) / standard (150–300ms, M3 easings) / lively (spring → CSS `linear()`) | `--ease-*`, `--duration-*`, spring params | `prefers-reduced-motion` → 0ms or fade; no >5s autoplay without controls |
| `texture` | none / grain (α 0.03–0.08) / gradient-mesh / pattern (α 0.04–0.08) | `--texture-*` | never under body text without an opaque surface; disabled under `prefers-contrast: more` |

**Pipeline.** Follow AntD's "algorithms" and the DTCG resolver order:
1. `seed → colorStrategy → neutral → appearance(light, dark) → type → shape → depth → stroke → density → motion → texture`
2. `contrastRepair(all roles × surfaces × {light, dark} × {standard, high})`
3. Emit `global.css` `@theme` vars, plus `theme.tokens.json` and `theme.resolver.json`.
4. Assert in Vitest. The existing `ux-contrast.test.ts` / `brand-tokens.test.ts` pattern extends to every axis.

**Plain-ESM building blocks** (no dependencies):
- OKLCH↔sRGB, hex, and chroma-reduction gamut mapping: already in `accent.mjs`.
- `maxChroma(L,H)`: binary search.
- `solveL(H, C, bg, target)`: binary search on L.
- WCAG 2 luminance and ratio.
- MCU hue-rotation tables (about 20 numbers, Apache-2.0).
- Utopia clamp generator.
- Comeau-style layered shadow generator.
- Spring → `linear()` sampler.
- Seeded PRNG (mulberry32) for reproducible "surprise me".
- Optional APCA Lc as a warning only; check the licence before vendoring.

**Libraries that are truly optional:**
- `@material/material-color-utilities` (Apache-2.0), only if exact Material parity or HCT is wanted.
- `culori` or `colorjs.io`, if more colour spaces or ΔE2000 are needed (e.g. a Huemint-style ΔE scorer).
- Terrazzo, if a project wants DTCG → multi-platform outputs.

None are needed for the core.

**Distinctness check.** Give each shipped look a DNA vector, and require that any two looks differ on at least three of {type.pair, density, shape, depth, color.strategy}. Today's looks differ only on font and blocks, which explains the roadmap's "siblings" note.

### Gaps
- The ranges above are recommendations, not tested against user perception or brand-diversity metrics. No published study on procedural theme diversity was found.
- Final verification of the spring constants, the M3 Expressive shape values and the browser support for `linear()` / `prefers-reduced-transparency` is still open (see §2 and §6).
