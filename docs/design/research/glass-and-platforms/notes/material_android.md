# Material Design 3 (incl. M3 Expressive) and Android platform UX: what a web starter template can adopt (as of 2026-12-04)

Scope note: m3.material.io is a JavaScript single-page app that returned no text to the fetch tool, so concrete token values below come from Google's own **generated token sources**: Jetpack Compose Material3 `tokens/*.kt` (header `VERSION: 41.1.19`, `GENERATED CODE`, Apache-2.0) and Material Web `tokens/versions/v0_192/*.scss`. Both are produced from the same Material token pipeline as the m3.material.io spec. All "accessed" dates are 2026-12-04. "[secondary]" marks figures seen only in press or search summaries, not on a Google page.

## 1. Material 3 Expressive: what it is, the research behind it, its new pieces, and what shipped through 2026

### Takeaway
M3 Expressive was announced on 2025-05-13 for Android 16 and Wear OS 6. Google calls it its "most researched" design update: 46 studies and more than 18,000 participants. Google reports faster spotting of key elements ("up to 4x"), parity of fixation times for users aged 45+, and a strong preference among 18–24-year-olds. It also warns that a "strong minority" preferred calmer designs. Concretely it adds a spring-physics motion scheme (spatial vs effects springs, standard vs expressive), a 35-shape library with morphing, "emphasized" type styles, and new components. In Compose, most of these components reached **stable on 2026-11-18 (material3 1.5.0)**; `MaterialShapes` and `LoadingIndicator` are still experimental.

### Cited Findings
**Announcement and rollout**
- Announced 2025-05-13 in "Android and Wear OS are getting a big refresh" (Mindy Brooks, VP Product Management, Android Platform). Google describes it as "one of our biggest updates in years" that builds on Material You. It comes to Android 16 and Wear OS 6, with Pixel devices first "later this year". Features named: springy notification dismissal with haptics, a blur on the shade background, emphasized typography, updated dynamic colour themes, customizable Quick Settings and Live Updates. Wear OS 6 claims "up to 10% more battery life". This post cites no research numbers. — [blog.google, 2025-05-13](https://blog.google/products/android/material-3-expressive-android-wearos-launch/)
- Dezeen (2025-05-28) calls M3 Expressive the fourth update to Material Design and repeats "46 studies with over 18,000 participants" [secondary]. — [Dezeen](https://dezeen.com/2025/05/28/google-ushers-in-age-of-expressive-interfaces-with-material-design-update/)
- The design was leaked by an early-published Google post on about 2025-05-05 [secondary, search snippet only]. — [9to5Google](https://9to5google.com/2025/05/05/material-3-expressive-leak/)

**Research claims (primary: Google Design article "Better, Easier, Emotional UX"; the page shows no publication date)**
- Scale: "46 separate research studies", "hundreds of designs", "more than 18,000 participants" worldwide. Methods: eye tracking, surveys/focus groups, experiments, usability testing. — [design.google](https://design.google/library/expressive-material-design-google-research)
- Eye-tracking study: participants used **10 apps** in both an M3 Expressive and a current-M3 version, in randomized order, wearing eye-tracking glasses in a lab. — [design.google](https://design.google/library/expressive-material-design-google-research)
- Findings:
  - Expressive design was preferred across age groups, "up to 87%" among 18–24-year-olds.
  - Key UI elements were spotted "up to four times faster", and in an email case study the larger Send button was spotted 4x faster.
  - Time to tap key actions fell "by seconds"; no exact figure is given.
  - Users **aged 45+ matched younger users' fixation times** across the 10 apps.
  - Desirability: +32% "subculture" perception, +34% modernity, +30% "rebelliousness".
  - Higher ratings for "energetic", "emotive" and "positive vibe". — [design.google](https://design.google/library/expressive-material-design-google-research)
- Counter-findings Google itself reports:
  - A playlist redesign that dropped the standard list pattern **lowered usability scores**.
  - Removing text labels from email actions **reduced usability**.
  - A "strong minority of users preferred calmer, less intense versions". — [design.google](https://design.google/library/expressive-material-design-google-research)
- The fundamentals of expressive design, as Google names them: "color, shape, size, motion, and containment". — [design.google](https://design.google/library/expressive-material-design-google-research)
- Android Developers' Wear OS "Benefits of expressive design" page uses vaguer wording: "dozens of separate research studies… tens of thousands of participants". It adds: "the more expressive design variants outperformed the baseline in terms of preference (~100% increase) and aesthetics (up to 170% increase)". It also says Google "chose to exceed existing standards for tap target size, color contrast". It gives guidance too: "Prioritize functionality… No amount of emotion can compensate for a lack of clarity". The origin story: a 2022 intern study prompted the question "Why did all these apps look so similar? So boring?" — [developer.android.com](https://developer.android.com/design/ui/wear/guides/get-started/benefits)

**Motion physics (spring tokens; verbatim from Google's generated Compose tokens, v41.1.19)**
- Compose's `MotionScheme.standard()` and `MotionScheme.expressive()` build `spring(dampingRatio = …, stiffness = …)` from these tokens. "Damping" is therefore a **damping ratio** (1.0 = critically damped). — [MotionScheme.kt](https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/MotionScheme.kt)
- **Expressive** scheme:

  | Spring | Stiffness | Damping ratio |
  |---|---|---|
  | Fast spatial | 800 | **0.6** |
  | Default spatial | 380 | 0.8 |
  | Slow spatial | 200 | 0.8 |
  | Fast effects | 3800 | 1.0 |
  | Default effects | 1600 | 1.0 |
  | Slow effects | 800 | 1.0 |

  — [ExpressiveMotionTokens.kt](https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ExpressiveMotionTokens.kt)
- **Standard** scheme:

  | Spring | Stiffness | Damping ratio |
  |---|---|---|
  | Fast spatial | 1400 | 0.9 |
  | Default spatial | 700 | 0.9 |
  | Slow spatial | 300 | 0.9 |
  | Effects (fast / default / slow) | 3800 / 1600 / 800 | 1.0 |

  The effects springs are identical to the expressive ones. Only spatial springs bounce, and only in the expressive scheme. — [StandardMotionTokens.kt](https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/StandardMotionTokens.kt)
- Third-party Flutter packages disagree on the expressive default-spatial damping: 0.8 in one, 0.73 in another. Google's generated token is **0.8**. — [search summary of pub.dev packages](https://pub.dev/documentation/material_expressive/0.8.0/); resolved by [ExpressiveMotionTokens.kt](https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ExpressiveMotionTokens.kt)
- The legacy duration/easing tokens remain in the same token set:
  - Durations: Short1–4 = 50/100/150/200 ms; Medium1–4 = 250/300/350/400 ms; Long1–4 = 450/500/550/600 ms; ExtraLong1–4 = 700/800/900/1000 ms.
  - Easings: Emphasized `cubic-bezier(0.2,0,0,1)`; EmphasizedDecelerate `(0.05,0.7,0.1,1)`; EmphasizedAccelerate `(0.3,0,0.8,0.15)`; Standard `(0.2,0,0,1)`; StandardDecelerate `(0,0,0,1)`; StandardAccelerate `(0.3,0,1,1)`; Legacy `(0.4,0,0.2,1)`. — [MotionTokens.kt](https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MotionTokens.kt)

**Shape library and morphing**
- `MaterialShapes` provides "35 predefined, normalized Material Design 3 shapes as `RoundedPolygon`s". They include Circle, Square, Slanted, Arch, Oval, Pill, Sunny, Cookie4Sided–Cookie12Sided, Clover4Leaf, Clover8Leaf, Burst, SoftBurst, Flower, Puffy and Heart. `toShape`/`toPath` convert `RoundedPolygon` and `Morph` instances. It is still **experimental** in material3 1.5.0 (2026-11-18). A promotion to stable was reverted during the 1.5.0 alphas. — [Compose Material3 release notes](https://developer.android.com/jetpack/androidx/releases/compose-material3)
- The expressive corner-size additions to the shape scale are listed under question 2: LargeIncreased 20dp, ExtraLargeIncreased 32dp, ExtraExtraLarge 48dp. — [ShapeTokens.kt](https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ShapeTokens.kt)

**Emphasized typography**
- Every one of the 15 baseline type styles has an `…Emphasized` twin with the **same size, line-height and tracking but one weight step heavier**:
  - Display, Headline, Title-Large and Body: Regular 400 → Medium 500.
  - Title-Medium/Small and Label: Medium 500 → Bold 700. — [TypeScaleTokens.kt](https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/TypeScaleTokens.kt)
- The typeface tokens name "Roboto Flex" as the variable typeface for both Brand and Plain roles, falling back to the platform SansSerif. — [TypefaceTokens.kt](https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/TypefaceTokens.kt)

**New and updated components, and their stability in 2026 (Compose material3)**
- 1.4.0 (2025-09-24):
  - The `material-icons` library is "no longer recommended"; use Material Symbols instead.
  - NavigationBar/Rail active label colour changed from `onSurface` to `secondary` "to improve usability, color contrast". — [release notes](https://developer.android.com/jetpack/androidx/releases/compose-material3)
- **1.5.0 stable (2026-11-18)** made these stable:
  - ToggleButton variants with shape morphing and `ButtonSize`, `SplitButton` (it replaces `SplitButtonLayout`), and `ButtonGroup` (width "squishing" via `Modifier.animateWidth`, plus overflow).
  - Expressive text fields (`roundedShape`, `tonalColors()`, label `Inside`/`Cutout`), expressive chips with shape-morph selection, and selectable/checkable menu items.
  - `VibrantTimePickerDialog` and the scroll `TimePicker`.
  - Wavy linear and circular progress indicators.
  - `FloatingToolbar`/`HorizontalFloatingToolbar`, segmented `ListItem`, `BottomAppBar`, the flexible top app bars and `SearchBar`.
  - It "Graduated the Expressive theming". The notes literally read "`MaterialTheme.expressiveLightColorScheme`, `MaterialTheme.materialExpressTheme`"; the second name looks like a typo in Google's notes.
  - Still experimental: `LoadingIndicator`/`ContainedLoadingIndicator` (a shape-morphing loader), `MaterialShapes`, `AppBarWithSearch`, carousel parallax, and the static `BottomSheet`.
  - `LocalMotionScheme` was deprecated (later removed) in favour of `MaterialTheme.motionScheme`.
  - material3 1.6.0-alpha02 shipped 2026-12-02. — [release notes](https://developer.android.com/jetpack/androidx/releases/compose-material3)
- By end of 2025, Google's own apps had adopted:
  - a search app bar with the avatar outside the pill, and the shorter navigation bar;
  - floating toolbars (Chat, Photos), a FAB menu (Docs, Drive) and shape loading indicators;
  - physics pull-to-refresh (Photos).
  - Adopters included Gmail, Docs, Sheets, Slides, Drive, Keep, Contacts, Phone, Chat, Photos, Meet and Clock.
  - 9to5Google called the result "Material 3.5". — [9to5Google recap, 2025-12-27](https://9to5google.com/2025/12/27/recap-material-3-expressive/)
- Navigation: the **navigation drawer is deprecated** in M3 Expressive in favour of a collapsed/expanded ("wide") navigation rail, and short bottom bars return on phones [secondary: press plus SAP Fiori mirror of M3 guidance]. Compose ships `WideNavigationRail`/`ModalWideNavigationRail` and `ShortNavigationBar`. — [9to5Google 2025-05-14](https://9to5google.com/2025/05/14/material-3-expressive-navigation/); [Compose release notes](https://developer.android.com/jetpack/androidx/releases/compose-material3)

### Inferences
- Converting Google's damping ratio ζ to the absolute damping that web spring APIs such as `motion/react` expect (mass 1): c = ζ·2·√k. My arithmetic, not a Google table:
  - Expressive: default spatial ≈ {stiffness 380, damping 31.2}; fast spatial ≈ {800, 33.9}; slow spatial ≈ {200, 22.6}.
  - Standard: default spatial ≈ {700, 47.6}; fast ≈ {1400, 67.4}; slow ≈ {300, 31.2}.
  - Effects: {3800, 123.3}, {1600, 80}, {800, 56.6}.
  - Rough 2% settle times: about 95–355 ms.
  - Overshoot: about 9.5% for expressive fast spatial, about 1.5% for the other expressive spatial springs, and 0% for effects.
  - This maps neatly onto Inceptor's "motion" DNA axis (calm = standard, lively = expressive), and onto a rule: **only spatial properties may overshoot; colour and opacity use critically damped "effects" springs**.
- The research supports *size, contrast and containment of primary actions*. The paper's own counterexamples argue that "expressive" must not remove labels or standard list patterns. That belongs in the UX rulebook, separate from any visual direction.
- The 46-study figure is Google's self-reported internal research, with no peer review or published method detail. Cite it as vendor research.

### Gaps
- The m3.material.io pages (Expressive overview, motion, shape) could not be read as text, so their exact prose, the shape-morph rules and the "design tactics" list are not quoted directly.
- I found no Google statement on when the design.google research article was published; press dates it to around May 2025.
- Material Web has received no Expressive components. Third-party web ports (for example, m3e web components) were seen only in search results and not evaluated.

## 2. The Material 3 token system: colour roles, HCT and dynamic colour, `@material/material-color-utilities`, contrast, type, shape, elevation, state layers

### Takeaway
The whole M3 token set is public and machine-readable:
- **Colour**: about 50 `md.sys.color` roles derived from a seed via HCT tonal palettes.
- **Type**: 15 styles plus 15 emphasized variants.
- **Shape**: a 0–48dp corner scale plus "full".
- **Elevation**: 6 levels of 0/1/3/6/8/12dp.
- **States**: hover 8%, focus 10%, pressed 10%, dragged 16%, disabled 38%.

`@material/material-color-utilities` (Apache-2.0, v0.4.0, released 2026-01-21) generates full light/dark schemes for 9 variants and continuous contrast from −1 to 1, in a few lines of JS. Inceptor's "hue" and "colour harmony" axes could map almost 1:1 onto seed plus variant.

### Cited Findings
**Colour roles and dynamic colour (library v0.4.0, inspected from the npm tarball)**
- `@material/material-color-utilities`: latest 0.4.0, published **2026-01-21**; previous 0.3.0 on 2024-06-24. Licence **Apache-2.0**. The README says "This repo is not accepting external contributions". — [npm registry](https://registry.npmjs.org/@material/material-color-utilities); [package tarball](https://registry.npmjs.org/@material/material-color-utilities/-/material-color-utilities-0.4.0.tgz)
- `Variant` enum: MONOCHROME, NEUTRAL, TONAL_SPOT, VIBRANT, EXPRESSIVE, FIDELITY, CONTENT, RAINBOW, FRUIT_SALAD. Each has a matching class (`SchemeTonalSpot`, `SchemeVibrant`, `SchemeExpressive`, …) with constructor `(sourceColorHct, isDark, contrastLevel, specVersion?, platform?)`. — [package tarball](https://registry.npmjs.org/@material/material-color-utilities/-/material-color-utilities-0.4.0.tgz)
- `contrastLevel` is documented as "Value from -1 to 1. -1 represents minimum contrast, 0 …". Material's standard, medium and high contrast map to 0, 0.5 and 1.0 (Compose/Android convention, seen in the library's usage). — [package tarball](https://registry.npmjs.org/@material/material-color-utilities/-/material-color-utilities-0.4.0.tgz)
- New in 0.4.0:
  - `SpecVersion = '2021' | '2025'`, with **default '2021'**. The 2025 spec applies only to EXPRESSIVE, VIBRANT, TONAL_SPOT and NEUTRAL; other variants fall back to 2021.
  - `Platform = 'phone' | 'watch'`. — [package tarball](https://registry.npmjs.org/@material/material-color-utilities/-/material-color-utilities-0.4.0.tgz)
- Colour roles exposed by `MaterialDynamicColors`:
  - Accents: primary/onPrimary/primaryContainer/onPrimaryContainer/inversePrimary, the same set for secondary, tertiary and error, plus **primaryDim, secondaryDim, tertiaryDim, errorDim** (2025 additions).
  - Surfaces: background, onBackground, surface, surfaceDim, surfaceBright, surfaceContainerLowest/Low/(default)/High/Highest, onSurface, surfaceVariant, onSurfaceVariant, inverseSurface, inverseOnSurface, surfaceTint.
  - Lines and overlays: outline, outlineVariant, shadow, scrim.
  - Fixed roles: primaryFixed/primaryFixedDim/onPrimaryFixed/onPrimaryFixedVariant, and the same for secondary and tertiary. — [package tarball](https://registry.npmjs.org/@material/material-color-utilities/-/material-color-utilities-0.4.0.tgz)
- The README shows the high-level helpers `themeFromSourceColor(argbFromHex('#f82506'), [custom colors])` and `applyTheme(theme, {target: document.body, dark: systemDark})`. These write Material token CSS custom properties. — [package README](https://registry.npmjs.org/@material/material-color-utilities/-/material-color-utilities-0.4.0.tgz)
- Verified locally on 2026-12-04, seed `#6750A4`, light mode:

  | Variant | Contrast | Primary |
  |---|---|---|
  | TonalSpot | 0 | `#65558f` |
  | TonalSpot | 0.5 | `#3c2d63` |
  | TonalSpot | 1.0 | `#312259` |
  | Vibrant | 0 | `#6f19ff` |
  | Expressive | 0 | `#006b5a` |
  | TonalSpot, spec '2025' | 0 | `#655789` |

  onPrimary was `#ffffff` throughout. Expressive **rotates the primary hue away from the seed**: a purple seed gave a teal primary. — local run of the 0.4.0 package (see Gaps for the import bug)
- Packaging bug found on 2026-12-04: v0.4.0's ESM build contains **extensionless relative imports**, for example `from '../dynamiccolor/dynamic_scheme'` in every `scheme_*.js` and `from './dynamic_color'` in `color_spec_2025.js`. Plain Node ESM therefore throws `ERR_MODULE_NOT_FOUND` when importing the package index. Bundlers that resolve extensions (such as Vite on the client) may be unaffected. — [package tarball](https://registry.npmjs.org/@material/material-color-utilities/-/material-color-utilities-0.4.0.tgz)

**Typescale (sp; Compose tokens v41.1.19)**

| Style | Size / line-height | Tracking | Weight |
|---|---|---|---|
| Display L / M / S | 57/64, 45/52, 36/44 | −0.25 (L), 0 (M, S) | 400 |
| Headline L / M / S | 32/40, 28/36, 24/32 | 0 | 400 |
| Title L | 22/28 | 0 | 400 |
| Title M | 16/24 | 0.15 | 500 |
| Title S | 14/20 | 0.1 | 500 |
| Body L | 16/24 | 0.5 | 400 |
| Body M | 14/20 | 0.25 | 400 |
| Body S | 12/16 | 0.4 | 400 |
| Label L | 14/20 | 0.1 | 500 |
| Label M | 12/16 | 0.5 | 500 |
| Label S | 11/16 | 0.5 | 500 |

Display, Headline and Title-L use the "Brand" face; the rest use "Plain". — [TypeScaleTokens.kt](https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/TypeScaleTokens.kt)

**Shape scale (dp)**
- None 0, ExtraSmall 4, Small 8, Medium 12, Large 16, **LargeIncreased 20**, ExtraLarge 28, **ExtraLargeIncreased 32**, **ExtraExtraLarge 48**, Full = circle/pill. Top-only, start and end variants exist for ExtraSmall, Large and ExtraLarge. The bold entries are expressive-era additions. — [ShapeTokens.kt](https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ShapeTokens.kt)
- Material Web (in maintenance) only supports none / extra-small / small / medium / large / extra-large / full as `--md-sys-shape-corner-*` CSS custom properties. — [material-web _md-sys-shape.scss](https://raw.githubusercontent.com/material-components/material-web/main/tokens/_md-sys-shape.scss)

**Elevation**
- Level0–5 = **0, 1, 3, 6, 8, 12 dp**. — [ElevationTokens.kt](https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ElevationTokens.kt)
- The surface roles (surfaceContainerLowest…Highest, surfaceDim/Bright) are M3's tonal-elevation mechanism: depth via surface tone rather than shadow. The `shadow` role is still in the scheme for shadowed components. — [package tarball role list](https://registry.npmjs.org/@material/material-color-utilities/-/material-color-utilities-0.4.0.tgz)

**State layers (opacity of the content colour overlaid on the container)**
- Compose tokens v41.1.19: **hover 0.08, focus 0.10, pressed 0.10, dragged 0.16, disabled 0.38**. — [StateLayerTokens.kt](https://raw.githubusercontent.com/androidx/androidx/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/StateLayerTokens.kt)
- Material Web tokens v0_192, older: hover 0.08, **focus 0.12, pressed 0.12**, dragged 0.16. The two sources disagree; the newer Compose token set lowered focus and pressed to 10%. — [material-web _md-sys-state.scss](https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-sys-state.scss)

### Inferences
- A "Material-inspired" Inceptor direction could be fully token-driven:
  - **Hue** = HCT seed.
  - **Colour harmony** = Variant: TonalSpot (calm), Vibrant (saturated), Expressive (hue-rotated, playful), Fidelity/Content (brand-faithful), Neutral/Monochrome (quiet).
  - Contrast slider = `contrastLevel`: 0, 0.5, or 1 for a high-contrast preference.
  - **Shape** = corner scale, with expressive steps 20/32/48.
  - **Depth** = tonal surfaces plus 0/1/3/6/8/12 elevation.
  - **Motion** = standard vs expressive springs.
  - **Density** = Material's own density steps (not verified here; see Gaps).
- Inceptor already uses CSS variables (shadcn style), so scheme output can be emitted at build time (seed → `--primary` etc.) with no runtime dependency. That avoids the 0.4.0 Node-ESM import bug during Astro SSR/build. Alternatively, pin 0.3.0 or bundle the package.
- State-layer opacities give a principled hover/pressed recipe: `color-mix(in oklab, var(--on-x) 8%, var(--x))`. It is directly portable to Tailwind v4.

### Gaps
- I could not read the m3.material.io colour-roles page text, so role *descriptions* and pairing rules are not quoted.
- Density-scale values (0, −1, −2, −3 → −4dp steps) were not verified in a fetched primary source this round.
- I did not verify whether Material's medium/high contrast is defined as exactly 0.5/1.0 on m3.material.io; this rests on library convention.

## 3. Material on the web today: Material Web, MUI, licences, fonts

### Takeaway
There is no actively developed first-party Material 3 web component library:
- **Material Web (`@material/web`) has been in maintenance mode since June 2024**. It still ships occasional releases (2.5.0 on 2026-07-15) and nightlies, but "no current work planned for new features", and it has no Expressive components.
- **MUI (v9, 2026) still does not ship MD3**, and its 2026 plan centres on Base UI.

The colour utilities, Roboto, Roboto Flex, Google Sans and Google Sans Flex are all openly licensed (Apache-2.0 / OFL-1.1), so the *tokens and fonts* are adoptable. The *components* would have to be Inceptor's own, on Base UI.

### Cited Findings
- MWC maintenance-mode announcement: GitHub discussion #5642, June 2024. Google is "no longer actively staffing" the project and "reassigned the engineers" (press: to support Google's internal Wiz framework). It is not deprecated. — [GitHub discussion #5642](https://github.com/material-components/material-web/discussions/5642); [9to5Google, 2024-06-25](https://9to5google.com/2024/06/25/material-web-components/)
- The MWC roadmap (freshness-reviewed 2026-07-31) states: "MWC is currently in maintenance mode… There is no current work planned for new features or components. Bug fixes or other contributions may be added on a case-by-case basis." — [material-web docs/roadmap.md](https://raw.githubusercontent.com/material-components/material-web/main/docs/roadmap.md)
- `@material/web` releases, all Apache-2.0: 2.3.0 (2025-03-27), 2.4.0 (2025-08-21), 2.4.1 (2025-10-27), **2.5.0 (2026-07-15)**; a nightly 2.5.1 was published 2026-12-04. — [npm registry](https://registry.npmjs.org/@material/web)
- Material Web exposes tokens as `--md-sys-*` CSS custom properties, for example `--md-sys-shape-corner-*`. — [material-web _md-sys-shape.scss](https://raw.githubusercontent.com/material-components/material-web/main/tokens/_md-sys-shape.scss)
- MUI:
  - The "2026 and beyond" post (2026-01-01) does not mention Material Design 3. It says "Base UI is where we are concentrating our foundational work going forward", with new Material UI components built on Base UI. — [mui.com blog](https://mui.com/blog/2026-and-beyond/)
  - The roadmap page (showing "Material UI v9.6.0") does not mention MD3 either. — [mui.com roadmap](https://mui.com/material-ui/discover-more/roadmap/)
  - MUI had earlier promised MD3 for late 2024 and did not deliver [secondary, search summary]. — [MUI 2024 updates](https://v6.mui.com/blog/material-ui-2024-updates/)
- Fonts (Google Fonts repo METADATA):

  | Font | Licence | Axes / date |
  |---|---|---|
  | Roboto | **OFL** | wdth, wght |
  | Roboto Flex | **OFL** | 13 axes: GRAD, XOPQ, XTRA, YOPQ, YTAS, YTDE, YTFI, YTLC, YTUC, opsz, slnt, wdth, wght |
  | Google Sans | **OFL** | GRAD, opsz, wght |
  | Google Sans Flex | **OFL** | ROND 0–100, opsz 1–144, slnt −10–0, wdth 25–151, wght 1–1000 |

  — [Roboto](https://raw.githubusercontent.com/google/fonts/main/ofl/roboto/METADATA.pb); [Roboto Flex](https://raw.githubusercontent.com/google/fonts/main/ofl/robotoflex/METADATA.pb); [Google Sans](https://raw.githubusercontent.com/google/fonts/main/ofl/googlesans/METADATA.pb); [Google Sans Flex](https://raw.githubusercontent.com/google/fonts/main/ofl/googlesansflex/METADATA.pb)
- Google Sans Flex was publicly released as open source on **2025-11-18** (9to5Google). Wikipedia dates the open-sourcing of plain Google Sans to 2025-12-10 [secondary]. Latin-focused; no CJK [secondary]. — [9to5Google, 2025-11-18](https://9to5google.com/2025/11/18/google-sans-flex-font-available/); [Wikipedia: Product Sans](https://en.wikipedia.org/wiki/Product_Sans)
- Self-hosting: `@fontsource-variable/google-sans-flex` is on npm (5.3.2, OFL-1.1). This matches Inceptor's existing `@fontsource-variable/*` approach. — [npm registry](https://registry.npmjs.org/@fontsource-variable/google-sans-flex)

### Inferences
- For Inceptor, "Material-inspired" should mean **Material tokens and rules on Inceptor's own Base UI/shadcn components**, not a dependency on `@material/web`. Mixing Lit web components into React islands would also complicate hydration and SSR, and the library is unstaffed. This matches CLAUDE.md's "pick one primitive family" rule.
- Google Sans Flex's ROND axis plus Material's shape scale is the most recognisable Expressive signature that is both legally adoptable and self-hostable. It is also the most "Google-looking", which is relevant to the generic-look risk in question 5.

### Gaps
- Licence wording of the m3.material.io guidelines themselves (documentation and imagery) was not checked. Only code and fonts were verified.
- Status of third-party M3 web libraries (mdui, m3e, BeerCSS) was not evaluated.

## 4. Android platform rules a web app must follow when packaged for Android (WebView/Tauri) or run as a PWA

### Takeaway
By late 2026 the hard rules are:
- **Edge-to-edge is mandatory** for targetSdk 35+ (opt-out disabled at 36). Google Play requires **targetSdk 36 since 2026-08-31**.
- **Predictive back is on by default** at targetSdk 36. `onBackPressed`/`KEYCODE_BACK` are no longer delivered.
- On displays of sw ≥ 600dp, **orientation, resizability and aspect-ratio locks are ignored** (temporary opt-out at 36, removed at 37).
- Layouts must adapt across the **window size classes**: compact < 600, medium 600–839, expanded 840–1199, large 1200–1599, extra-large ≥ 1600 dp.
- Touch targets must be **≥ 48×48dp**.
- Text must survive **200% nonlinear font scaling**.

The web layer receives insets as `env(safe-area-inset-*)`, fully from WebView M144.

### Cited Findings
**Edge-to-edge and insets**
- Android 15 enforced edge-to-edge for apps targeting API 35. For apps targeting **Android 16 (API 36)**, `windowOptOutEdgeToEdgeEnforcement` "is deprecated and disabled, and your app can't opt-out of going edge-to-edge". — [Android 16 behavior changes](https://developer.android.com/about/versions/16/behavior-changes-16)
- WebView inset support by version:

  | Version | Insets supported | Scope |
  |---|---|---|
  | **M136** | `displayCutout()` + `systemBars()` via CSS `safe-area-inset-*` | **fullscreen WebViews only** |
  | **M139** | IME (keyboard) via visual-viewport resizing, bottom edge only | all WebViews |
  | **M144** | displayCutout + systemBars | **all WebViews regardless of fullscreen** |

  — [Understand window insets in WebView](https://developer.android.com/develop/ui/views/layout/webapps/understand-window-insets)
- Further WebView inset guidance from the same page:
  - Insets are non-zero only where system UI overlaps the WebView's bounds.
  - Native wrappers must "zero" handled insets with `WindowInsetsCompat.Builder(...).setInsets(types, Insets.NONE)` rather than return `CONSUMED`, or they get double padding or "ghost padding".
  - Web code must not `blur()` on resize events, or the keyboard dismisses itself in a loop. — [Understand window insets in WebView](https://developer.android.com/develop/ui/views/layout/webapps/understand-window-insets)
- Chrome on Android: from **Chrome 135** the viewport can extend under the gesture navigation bar. Large screens were excluded at launch.
  - `<meta name="viewport" content="…, viewport-fit=cover">` opts in at load.
  - Use `bottom: env(safe-area-inset-bottom, 0px)` for fixed bottom bars, plus the new `safe-area-max-inset-bottom`.
  - "Don't set the `padding` to a safe-area-inset value": Chrome won't retract the "chin" when it detects that anti-pattern. — [Chrome edge-to-edge guide, 2025-02-28](https://developer.chrome.com/docs/css-ui/edge-to-edge)
- Tauri:
  - Edge-to-edge with `--safe-area-inset-*` injection and keyboard height is available through the community crate `tauri-plugin-edge-to-edge` (new; check maintenance). — [lib.rs](https://lib.rs/crates/tauri-plugin-edge-to-edge)
  - Back button: `@tauri-apps/api` **2.9.0** added `app.onBackButtonPress` for Android [search summary of release notes; handler semantics not verified]. — [Tauri 2.9.0 release notes](https://v2.tauri.app/release/@tauri-apps/api/v2.9.0/)

**Predictive back**
- For apps targeting **Android 16 (API 36)** running on Android 16+: the predictive back system animations (back-to-home, cross-task, cross-activity) "are enabled by default". `onBackPressed` "is not called" and `KEYCODE_BACK` "is not dispatched anymore". A temporary opt-out is `android:enableOnBackInvokedCallback="false"`. — [Android 16 behavior changes](https://developer.android.com/about/versions/16/behavior-changes-16)

**Adaptive layouts and large screens**
- Window size classes (width; share of devices from Google's own table):

  | Class | Width | Typical device |
  |---|---|---|
  | Compact | < 600dp | 99.96% of phones in portrait |
  | Medium | 600 ≤ w < 840 | 93.73% of tablets in portrait |
  | Expanded | 840 ≤ w < 1200 | 97.22% of tablets in landscape |
  | Large | 1200 ≤ w < 1600 | — |
  | Extra-large | ≥ 1600 | desktop |

  Height classes: compact < 480 (99.78% of phones in landscape), medium 480–899, expanded ≥ 900. Window size classes "are not intended for isTablet-type logic"; the class can change at runtime. Large and extra-large were added beyond Material's original three. — [Use window size classes](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes)
- Navigation by size class: `NavigationSuiteScaffold` defaults to a **navigation bar if width *or* height is compact (or tabletop posture), and a navigation rail otherwise**. A permanent drawer is an opt-in override for expanded widths. — [Build adaptive navigation](https://developer.android.com/develop/adaptive-apps/guides/build-adaptive-navigation)
- Android 16 (API 36): on displays with **smallest width ≥ 600dp**, `screenOrientation`, `resizableActivity`, `minAspectRatio`/`maxAspectRatio` and `setRequestedOrientation()` are ignored and apps fill the window. Games and screens below sw600dp are exempt. The opt-out is `PROPERTY_COMPAT_ALLOW_RESTRICTED_RESIZABILITY`. — [Android 16 behavior changes](https://developer.android.com/about/versions/16/behavior-changes-16)
- Android 17 (API 37): that opt-out "will no longer be available". — [Android 17 behavior changes](https://developer.android.com/about/versions/17/behavior-changes-17)
- Adaptive app quality tiers:
  - **Tier 3 "Adaptive ready"**: full-screen, not letterboxed, basic keyboard/mouse/stylus support. This is the baseline for Play on large screens.
  - **Tier 2 "Adaptive optimized"**.
  - **Tier 1 "Adaptive differentiated"**: multitasking, postures, drag-and-drop, stylus.
  - Test devices: foldable 1:1 inner display (802×802dp), 4:3 inner display (1024×768dp), 8" tablet 1024×640dp, 10.5" tablet 1280×800dp, 13" Chromebook 1600×900dp.
  - These guidelines replaced the large-screen quality guidelines; archive versions are dated 2026-01-21 and 2026-04-07. — [Adaptive app quality](https://developer.android.com/docs/quality-guidelines/adaptive-app-quality)

**Accessibility**
- Touch targets: "at least **48dp×48dp**. Larger is even better". Precise pointer input may be smaller. — [Make apps more accessible](https://developer.android.com/guide/topics/ui/accessibility/apps)
- Contrast: **4.5:1** for text smaller than 18sp, or bold and smaller than 14sp; **3:1** for other text. — [Make apps more accessible](https://developer.android.com/guide/topics/ui/accessibility/apps)
- Content descriptions should state purpose ("Submit", not "Submit button") and be unique per list item. TalkBack reads `Text` automatically. — [Make apps more accessible](https://developer.android.com/guide/topics/ui/accessibility/apps)
- Android 14 supports **font scaling up to 200%** with a **nonlinear** curve, so large text grows less. Google advises testing at 200% and not using sp for padding [search snippet of the Android 14 features page plus the Flutter migration doc]. — [Android 14 features](https://developer.android.com/about/versions/14/features); [Flutter breaking-change doc](https://docs.flutter.dev/release/breaking-changes/android-14-nonlinear-text-scaling-migration)

**Store policy**
- Google Play: new apps and updates must **target Android 16 (API 36) from 2026-08-31**, with extensions to 2026-11-01 on request. Wear OS and Automotive must target 35; TV and XR must target 34 [official page, via search summary]. — [Target API level requirements](https://developer.android.com/google/play/requirements/target-sdk)

### Inferences
- A Tauri/WebView build of an Inceptor project is effectively forced edge-to-edge (Play's targetSdk 36 requirement plus the disabled opt-out). The template should therefore ship by default:
  - `viewport-fit=cover`;
  - safe-area-aware fixed bars that use `bottom: env(...)`, not padding;
  - a single owner of insets (native *or* web, never both).
- Recommended web breakpoints for an "Android-faithful" layout: 600 / 840 / 1200 / 1600 px (CSS px ≈ dp at default zoom). Navigation: bottom bar < 600 **or when height is < 480**; rail ≥ 600; drawer optional ≥ 840 (and deprecated in M3 Expressive styling).
- Back handling in a Tauri shell must be routed explicitly (history pop, or close an open dialog/sheet first) through `onBackButtonPress`. Legacy `KEYCODE_BACK` interception will not fire at targetSdk 36.
- Because rotation and resizing can no longer be locked on large screens, Inceptor pages must never assume portrait. This is testable with the 802×802 and 1024×768 viewports listed above.

### Gaps
- No primary Google statement was found on predictive-back *visuals* for web content inside a WebView, or on PWAs/TWAs specifically.
- Tauri's own edge-to-edge defaults on Android in 2026 were not verified in Tauri docs, and neither were the exact `onBackButtonPress` semantics.
- The dark-theme rules (Android "force dark" for WebView, `prefers-color-scheme` propagation) were not fetched this round.

## 5. Criticism and limits of M3 Expressive, and the "generic Material look" risk

### Takeaway
Reception was split:
- Press and readers criticised Expressive as cartoonish or "childish", heavy and bold in type and icons, over-containerised, and inconsistent even across Google's own apps.
- Self-selected polls skewed positive.

Google's own research admits that a strong minority prefer calmer UIs and that dropping labels or standard patterns hurts usability. The deeper risk for Inceptor is sameness. Expressive was born from Google asking "Why did all these apps look so similar? So boring?". Copying Material wholesale (Roboto/Google Sans, pill buttons, tonal purples) recreates exactly that sameness.

### Cited Findings
- Android Authority (Stephen Schenck, 2025-10-31) rounded up reader complaints:
  - "This whole UI looks like a caricature of what it used to be";
  - "childification" of UX;
  - "The new font is like a comic sans clone and too bold";
  - icons "too bold & too rounded";
  - a notification shade that "looks horrible… with all the app colors";
  - "wobbly notification swipe animations";
  - lost palette choice ("now I can't" pick my colour palette). — [Android Authority](https://www.androidauthority.com/material-3-expressive-dislike-3608927/)
- 9to5Google's year-end recap (Abner Li, 2025-12-27) called it "an absolute success" on phones, tablets and watches. It also called the apps inconsistent and "contradictory", the interfaces "cluttered and over-containerized, especially list views", and the extra-large buttons "out of proportion". Drive reportedly moved *away* from containers, and the Drive FAB menu is "unwieldy". — [9to5Google](https://9to5google.com/2025/12/27/recap-material-3-expressive/)
- Other press criticism [secondary; search snippets only, articles not fetched]:
  - Android Authority's Robert Triggs said it "doubles down on almost everything that rubs me the wrong way".
  - Gizmodo called it Google's "most opinionated" Android take and raised usability concerns.
  - PhoneArena: it "looks great… if you have a Pixel".
  - Android Authority's reader poll: about 63% "loved" it and about 90% thought it "okay to great". The poll is self-selected. — [Android Authority survey](https://www.androidauthority.com/android-16-material-3-expressive-survey-results-3598097); [Gizmodo](https://gizmodo.com/android-16s-huge-visual-redesign-is-definitely-funky-but-is-it-more-usable-2000601566); [PhoneArena](https://www.phonearena.com/news/I-cant-get-excited-about-Android-16s-cool-redesign_id170406)
- Google's own caveats:
  - "A strong minority of users preferred calmer, less intense versions."
  - "Don't compromise your product's core functionality for visual flourishes."
  - "Use research to find the right balance between freshness and familiarity, playfulness, and professionalism."
  - Removing labels and standard list patterns lowered usability. — [Android Developers: Benefits of expressive design](https://developer.android.com/design/ui/wear/guides/get-started/benefits); [design.google](https://design.google/library/expressive-material-design-google-research)
- Origin of Expressive in a sameness critique: a 2022 study led to "a team-wide design debate… Why did all these apps look so similar? So boring?" — [Android Developers: Benefits of expressive design](https://developer.android.com/design/ui/wear/guides/get-started/benefits)

### Inferences
- If Inceptor adds a "Material-inspired" direction, it should be **one direction among many, seeded rather than fixed**:
  - Use HCT seed + Variant + contrastLevel rather than baseline purple `#6750A4`.
  - Allow non-Google type pairings, and use Google Sans Flex only on purpose.
  - Cap containment and button size.
  - Default to standard springs, with expressive springs opt-in.
  - This keeps the research-backed parts (large primary actions, high contrast, labelled actions, the state-layer system) without the "every app looks like Gmail" outcome.
- Candidate UX-rulebook entries with research backing:
  1. Make the primary action larger and higher-contrast; it was spotted up to 4x faster.
  2. Never remove text labels from actions for style.
  3. Keep standard list patterns for scannable collections.
  4. Expressive styling helps older users find elements (45+ parity), but offer a calm option.
  5. Touch targets ≥ 48dp; text contrast ≥ 4.5:1 (or 3:1 for large/bold text).
  6. Test at 200% font scale.

### Gaps
- I found no formal critique from design publications or practitioners; criticism comes from tech press and reader comments.
- I found no independent replication of Google's Expressive research.
- I could not determine whether M3 Expressive changed further in Android 17 (2026). The Android 17 behavior-change page lists no visual-design changes.
