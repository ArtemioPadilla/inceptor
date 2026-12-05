# Apple HIG (beyond Liquid Glass) and platform-adaptive UI for web apps shipped as PWA / Tauri desktop / Tauri Android — state as of December 2026

Research date: 2026-12-04. Apple HIG pages were read through their JSON data endpoints
(`developer.apple.com/tutorials/data/design/human-interface-guidelines/<page>.json`), which carry the
same text as the rendered HIG pages, including each page's change log. "Accessed 2026-12-04" applies to
every link unless a different date is given. Primary sources are Apple, Microsoft, MDN, web.dev, Flutter,
Ionic, Tauri, GNOME and Android/Chromium docs. Secondary sources are marked **[secondary]**.

---

## 1. Apple HIG fundamentals as currently published (2025–2026 redesign era)

### Takeaway
The HIG publishes exact type ramps, hit-target sizes, contrast minimums and system-colour values that a
web token system can copy. It deliberately does **not** publish numeric layout margins; layout is done with
safe areas and size classes. Apple's SF fonts may **not** be embedded or served on a website (licence),
but `system-ui` / `-apple-system` render the font the OS already has, and that is the legal way to get SF
on Apple devices. As of June 2026 the HIG has a "Design principles" page with eight principles (Purpose,
Agency, Responsibility, Familiarity, Flexibility, Simplicity, Craft, Delight). The "hierarchy, harmony,
consistency" triad belongs to the WWDC25 session on the Liquid Glass design system, not to that page.

### Cited Findings

**Design principles**
- WWDC25 session 356, "Get to know the new design system" (June 2025), frames the 26-generation design around three ideas. **Hierarchy**: "Instead of relying on decoration, hierarchy should be expressed through layout and grouping." **Harmony**: "your interface elements should complement the system's rhythm and tone, not clash with it", and "a unified rhythm between what you hold and what you see". **Consistency**: "Use the same symbols across devices to preserve meaning and build familiarity through repetition"; components should "always support the same set of core interactions." — [Apple WWDC25 #356](https://developer.apple.com/videos/play/wwdc2025/356/)
- The HIG "Design principles" page was "Reintroduced" on **2026-06-08** with eight principles:
  - **Purpose**: "Make something meaningful."
  - **Agency**: "Let people do things their own way … make it easy to recover from mistakes."
  - **Responsibility**: "Act in people's best interest … prioritizing safety and privacy."
  - **Familiarity**: "Build on what people know … Ground your experience in established physical and digital patterns and apply them consistently."
  - **Flexibility**: "Adapt to diverse contexts and needs … support as many devices, types of interaction, and perspectives as possible."
  - **Simplicity**: "Be clear and direct … every element earning its place."
  - **Craft**: "Care about every detail."
  - **Delight**: "Make it human."
  — [Apple HIG: Design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles) ([JSON](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/design-principles.json)); [HIG What's new, 2026-06-08](https://developer.apple.com/design/whats-new/)
- WWDC26 added a video, "Principles of great design". — [HIG What's new](https://developer.apple.com/design/whats-new/)

**Typography.** Point sizes are "based on 144 ppi for @2x and 216 ppi for @3x designs". Source for this block: [Apple HIG: Typography](https://developer.apple.com/design/human-interface-guidelines/typography) ([JSON](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/typography.json)).
- iOS/iPadOS Dynamic Type at the default "Large" size. Columns are style, weight, size/leading in pt, and emphasized weight:
  - Large Title: Regular, 34/41, Bold
  - Title 1: Regular, 28/34, Bold
  - Title 2: Regular, 22/28, Bold
  - Title 3: Regular, 20/25, Semibold
  - Headline: Semibold, 17/22, Semibold
  - Body: Regular, 17/22, Semibold
  - Callout: Regular, 16/21, Semibold
  - Subhead: Regular, 15/20, Semibold
  - Footnote: Regular, 13/18, Semibold
  - Caption 1: Regular, 12/16, Semibold
  - Caption 2: Regular, 11/13, Semibold
- macOS built-in text styles, same columns. macOS "doesn't support Dynamic Type."
  - Large Title: Regular, 26/32, Bold
  - Title 1: Regular, 22/26, Bold
  - Title 2: Regular, 17/22, Bold
  - Title 3: Regular, 15/20, Semibold
  - Headline: **Bold**, 13/16, Heavy
  - Body: Regular, 13/16, Semibold
  - Callout: Regular, 12/15, Semibold
  - Subheadline: Regular, 11/14, Semibold
  - Footnote: Regular, 10/13, Semibold
  - Caption 1: Regular, 10/13, Medium
  - Caption 2: **Medium**, 10/13, Semibold
- Default and minimum text sizes:
  - iOS/iPadOS: default 17 pt, minimum 11 pt
  - macOS: default 13 pt, minimum 10 pt
  - visionOS: default 17 pt, minimum 12 pt
  - watchOS: default 16 pt, minimum 12 pt
  - tvOS: default 29 pt, minimum 23 pt
  - "If you use a custom font with a thin weight, aim for larger than the recommended sizes."
- Weights: "In general, avoid light font weights." Prefer Regular, Medium, Semibold or Bold, and avoid Ultralight, Thin and Light. System fonts are variable and "support dynamic optical sizes"; the system "dynamically adjusts tracking at every point size."
- System font families. SF Pro is the system font on iOS, iPadOS, macOS, tvOS and visionOS. SF Compact is the system font on watchOS. New York (NY) is the serif companion, and "iOS and iPadOS apps can also use NY." SF also comes in SF Mono, rounded variants, and SF Arabic, Armenian, Georgian and Hebrew.
- "System fonts automatically support Dynamic Type … and respond when people turn on accessibility features, such as Bold Text. If you use a custom font, make sure it implements the same behaviors."
- Change log: 2025-12-16 "Added emphasized weights to the Dynamic Type style specifications for each platform"; 2025-03-07 expanded Dynamic Type guidance. — [HIG What's new](https://developer.apple.com/design/whats-new/)

**SF font licence and the web**
- Apple's font licence: "THE APPLE SAN FRANCISCO FONT IS TO BE USED SOLELY FOR CREATING MOCK-UPS OF USER INTERFACES TO BE USED IN SOFTWARE PRODUCTS RUNNING ON APPLE'S iOS, OS X OR tvOS OPERATING SYSTEMS." Further: "You may not embed the Apple Font in any software programs or other products … you may not use the Apple Font to, create, develop, display or otherwise distribute any documentation, artwork, **website content** or any other work product." It also forbids mock-ups "for software products running on any non-Apple operating system". The licence is tied to being a registered Apple Developer. The licence text on the page is dated 2016-02-24 and covers SF and SF Compact; the page shows no separate licence text for SF Pro, SF Mono or New York. — [Apple Fonts](https://developer.apple.com/fonts/)
- Flutter renders "San Francisco (with a fallback font where the license doesn't allow use)" on iOS. This confirms that framework vendors treat SF as licence-restricted outside Apple platforms. — [Flutter: Automatic platform adaptations](https://docs.flutter.dev/ui/adaptive-responsive/platform-adaptations)
- web.dev's PWA course recommends a system font stack that starts with `-apple-system, BlinkMacSystemFont, "Segoe UI"`, then `system-ui`, "so text matches the platform font". — [web.dev Learn PWA: App design](https://web.dev/learn/pwa/app-design)
- How the generic keywords map on Apple platforms **[secondary]**:
  - `ui-sans-serif`, `system-ui` and `-apple-system` → SF Pro
  - `ui-serif` → New York
  - `ui-rounded` → SF Rounded
  - `ui-monospace` → SF Mono
  - The `ui-*` keywords shipped in Safari 13.1. Chrome and Firefox support for them is missing or partial per caniuse.

  — [System font deep dive](https://blog-236.pages.dev/blog/system-font-deep-dive) **[secondary]**; [Michael Tsai 2018](https://mjtsai.com/blog/2018/04/02/system-fonts-in-css) **[secondary]**; [caniuse: extended-system-fonts](https://caniuse.com/extended-system-fonts)

**Hit targets and spacing.** Source: [Apple HIG: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) ([JSON](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/accessibility.json)).
- Default and minimum control sizes:
  - iOS/iPadOS: default **44×44 pt**, minimum 28×28 pt
  - macOS: default **28×28 pt**, minimum 20×20 pt
  - visionOS: default 60×60 pt, minimum 28×28 pt
  - watchOS: default 44×44 pt, minimum 28×28 pt
  - tvOS: default 66×66 pt, minimum 56×56 pt
- Spacing: "about 12 points of padding around elements that include a bezel. For elements without a bezel, about 24 points of padding works well around the element's visible edges."
- visionOS: "place buttons so their centers are at least 60 points apart." — [Apple HIG: Layout](https://developer.apple.com/design/human-interface-guidelines/layout)

**Contrast and larger text.** Source: [Apple HIG: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility).
- Minimum contrast, quoting WCAG AA: text up to 17 pt needs 4.5:1; 18 pt and larger needs 3:1; bold text of any size needs 3:1. Check minimum contrast in both light and dark if you support Dark Mode.
- If the default design doesn't meet these ratios, "ensure it at least provides a higher contrast color scheme when the system setting Increase Contrast is turned on."
- "Ideally, give people the option to enlarge text by at least 200 percent (or 140 percent in watchOS apps)."

**Layout and safe areas.** Source: [Apple HIG: Layout](https://developer.apple.com/design/human-interface-guidelines/layout) ([JSON](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/layout.json)).
- "A safe area defines the area within a window that isn't covered on the edge by a hardware feature or another view within the window, like a toolbar, tab bar, or status bar. Respecting the safe area is essential to make sure system UI and hardware features like the Dynamic Island don't obstruct content and controls."
- Layout guides "apply standard margins around content and restrict the width of text for optimal readability". The page gives **no numeric iOS margins**.
- Size classes: "Determine layout based on size classes, not device type or orientation." "Keep functionality the same as size classes change, and keep layout changes recognizable and familiar to the platform."
- macOS: "Avoid placing controls or critical information at the bottom of a window" and "Avoid displaying content behind the camera housing at the top edge of the window."
- tvOS is the only platform with numeric insets: 60 pt from the top and bottom, 80 pt from the sides.
- Change log: 2026-09-09 "Updated guidance to reflect current best practices"; 2025-06-09 "Added guidance for Liquid Glass".

**Colour.** Source: [Apple HIG: Color](https://developer.apple.com/design/human-interface-guidelines/color) ([JSON](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/color.json)).
- "Avoid hard-coding system color values … The actual color values may fluctuate from release to release."
- "Avoid redefining the semantic meanings of dynamic system colors", for example don't use separator as a text colour.
- Semantic colours on iOS: label, secondaryLabel, tertiaryLabel, quaternaryLabel, placeholderText, separator, opaqueSeparator, link.
- Two background stacks on iOS: systemBackground, secondarySystemBackground and tertiarySystemBackground, plus a parallel set of systemGroupedBackground variants for grouped lists.
- macOS has about 40 semantic colours, including labelColor, controlAccentColor, windowBackgroundColor, separatorColor and selectedContentBackgroundColor.
- System colour values for iOS after the June 2025 update. Each row gives light, dark, increased-contrast light and increased-contrast dark (RGB):
  - Red: 255,56,60 / 255,66,69 / 233,21,45 / 255,97,101
  - Orange: 255,141,40 / 255,146,48 / 197,83,0 / 255,160,86
  - Yellow: 255,204,0 / 255,214,0 / 161,106,0 / 254,223,67
  - Green: 52,199,89 / 48,209,88 / 0,137,50 / 74,217,104
  - Mint: 0,200,179 / 0,218,195 / 0,133,117 / 84,223,203
  - Teal: 0,195,208 / 0,210,224 / 0,129,152 / 59,221,236
  - Cyan: 0,192,232 / 60,211,254 / 0,126,174 / 109,217,255
  - Blue: 0,136,255 / 0,145,255 / 30,110,244 / 92,184,255
  - Indigo: 97,85,245 / 109,124,255 / 86,74,222 / 167,170,255
  - Purple: 203,48,224 / 219,52,242 / 176,47,194 / 234,141,255
  - Pink: 255,45,85 / 255,55,95 / 231,18,77 / 255,138,196
  - Brown: 172,127,94 / 183,138,102 / 149,109,81 / 219,166,121
- "If you define a custom color, make sure to supply light and dark variants, and an increased contrast option for each variant."
- "Even if your app ships in a single appearance mode, provide both light and dark colors to support Liquid Glass adaptivity."
- "Avoid relying solely on color to differentiate between objects, indicate interactivity, or communicate essential information."
- Change log: 2025-06-09 "Updated system color values"; 2025-12-16 updated guidance for Liquid Glass.

**Materials (summary only).** Liquid Glass "has no inherent color, and instead takes on colors from the content directly behind it". "Apply color sparingly to the Liquid Glass material." "To emphasize primary actions, apply color to the background rather than to symbols or text." — [Apple HIG: Color](https://developer.apple.com/design/human-interface-guidelines/color)

**Motion and Reduce Motion.** Source: [Apple HIG: Motion](https://developer.apple.com/design/human-interface-guidelines/motion) ([JSON](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/motion.json)).
- "Add motion purposefully … Don't add motion for the sake of adding motion. Gratuitous or excessive animation can distract people and may make them feel disconnected or physically uncomfortable."
- Make motion optional: never use it "as the only way to communicate important information."
- "Aim for brevity and precision in feedback animations."
- "In apps, generally avoid adding motion to UI interactions that occur frequently."
- "don't make people wait for an animation to complete before they can do anything."
- The page gives **no durations or easing values**. The 2025-09-09 change log entry adds Liquid Glass motion: emphasis is stronger for direct touch and "more subdued … using a trackpad."
- Reduce Motion: reduce "automatic and repetitive animations, including zooming, scaling, and peripheral motion". Specifically: tighten springs to reduce bounce; track animations directly with gestures; avoid animating depth changes on the z-axis; "Replacing transitions in x-, y-, and z-axes with fades"; avoid animating into and out of blurs. — [Apple HIG: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)

**Navigation: tab bar, sidebar, toolbar.** Source: [Apple HIG: Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) ([JSON](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/tab-bars.json)).
- "Use a tab bar to support navigation, not to provide actions … If you need to provide controls that act on elements in the current view, use a toolbar instead."
- "Prefer a tab bar for navigation"; for complex apps offer a tab bar that converts to a sidebar.
- No fixed tab count: "it's generally easier to navigate among fewer tabs". When space runs out the trailing tab becomes "More", which "makes it harder for people to reach and notice content". For user-customised tabs on iPadOS, "aim for a default list of five or fewer."
- Placement: on iOS the tab bar "floats above content at the bottom of the screen"; on iPadOS it sits "near the top of the screen"; on visionOS it is vertical on the leading side.
- iOS can add "a dedicated search tab at the trailing end". The tab bar can minimise on scroll, with its accessory (for example a mini player) moving inline.
- Keep the tab bar visible across sections; hide it only under a modal. "Don't disable or hide tab bar buttons, even when their content is unavailable."
- Labels: "Use single words whenever possible." "Prefer filled symbols." Icons sit above labels in compact widths and beside them in regular widths.
- Change log: 2026-06-08 "Updated terminology and art"; 2025-12-16 and 2025-07-28 Liquid Glass updates.

**Toolbars (WWDC25).** Source: [WWDC25 #356](https://developer.apple.com/videos/play/wwdc2025/356/).
- Remove extra backgrounds and borders from bars, and group items by function and frequency.
- Don't put a symbol and a text button in the same group, because it "could be perceived as a single button".
- Move secondary actions into a menu.
- Keep the primary action separate and tinted: "a blue checkmark on iOS and iPadOS, or as a prominent text button on macOS."

**Modality and sheets.** Source: [Apple HIG: Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) ([JSON](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/sheets.json)).
- Use a sheet "for requesting specific information … or presenting a simple task". "For complex or prolonged user flows, consider alternatives."
- "Display only one sheet at a time." If a sheet would open another sheet, "close the first sheet before displaying the new one."
- Button placement on iOS/iPadOS, updated **2026-03-24**:
  - In a single-view sheet, Cancel goes on the leading edge of the top toolbar and Done on the trailing edge.
  - In multi-step flows, Back replaces Cancel after step 1, and Done stays inactive until the final step.
  - Always pair Done with Cancel or Back, and never show all three at once.
- Swipe down to dismiss is expected. If there are unsaved changes, confirm with an action sheet.
- Detents on iPhone: **large** is full height and **medium** is "about half". "Include a grabber in a resizable sheet."
- On macOS a sheet is a "cardlike view with rounded corners that floats on top of its parent window", and the parent is dimmed. Use a panel instead when people need to give input repeatedly.

**VoiceOver and Dynamic Type**
- VoiceOver guidance moved to its own page on 2025-03-07; the core rule is "Describe your app's interface and content for VoiceOver." Dynamic Type guidance moved to the Typography page. — [Apple HIG: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility); [HIG What's new](https://developer.apple.com/design/whats-new/)

**Keyboard on macOS.** Source: [Apple HIG: Keyboards](https://developer.apple.com/design/human-interface-guidelines/keyboards) ([JSON](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/keyboards.json)).
- "In general, don't repurpose standard keyboard shortcuts."
- Standard shortcuts:
  - ⌘Q quits
  - ⌘W closes the active window
  - ⌘N creates a new document
  - ⌘O opens the open dialog
  - ⌘S saves
  - ⌘Z undoes; ⇧⌘Z redoes
  - ⌘, opens the app's settings window
  - ⌘F opens Find
  - ⌘P prints
  - ⌘H hides the app
  - ⌘M minimises the window
  - ⌘? opens Help
- Modifier order in custom shortcuts: "Control, Option, Shift, Command". "Prefer the Command key as the main modifier"; "Avoid using the Control key as a modifier."
- "Support Full Keyboard Access when possible."

**Branding (Apple's own rule on brand vs. platform).** Source: [Apple HIG: Branding](https://developer.apple.com/design/human-interface-guidelines/branding) ([JSON](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/branding.json)). Change log: 2026-09-09 "Refined guidance for using brand color." Related WWDC26 session: "Communicate your brand identity on iOS" (#251).
- Goal: "express their unique brand identity in ways that make them instantly recognizable while feeling at home on the platform."
- Accent colour: "Apply your app's accent color judiciously … Minimize its use on controls and instead use it intentionally for primary actions or status indicators … consider moving it into the content layer, where it scrolls beneath Liquid Glass controls."
- Fonts: use "a custom font for headlines and subheadings while using system fonts for body copy and captions". A custom font must support Bold Text and Dynamic Type.
- Components: "Express your brand with familiar components … ensure that details like sizing, placement, and behavior continue to preserve a familiar experience that's appropriate for the platform."
- Patterns: "Place UI in expected locations, use standard symbols to represent common actions, and rely on established conventions for navigation and modality."
- "Ensure branding always defers to content."
- Logo: "Resist the temptation to display your logo throughout your app."
- "Avoid using a launch screen as a branding opportunity."

### Inferences
- **Web token mapping.** On iOS Safari and WKWebView, 1 CSS px renders at about 1 pt, so the HIG pt values can be used directly as CSS px. This is an inference from the point/ppi definition; verify on device.
  - Ramp: body 17/22, footnote 13/18, caption 12/16 and 11/13 at the bottom.
  - Hit targets: 44 px minimum on touch; 28 px is enough on pointer-only desktop.
  - Minimum text: 11 px on touch layouts and 10 px on desktop. A 12 px floor matches Microsoft too (see §4).
- Map `--text-*` tokens to the iOS Large ramp on `pointer: coarse` or narrow viewports, and to a denser ramp (macOS 13 px body, Windows 14 px body) on desktop shells. Use rem so browser and OS text scaling applies; that is the web analogue of Dynamic Type. MDN now lists a `preferred-text-scale` env variable (§3), which may become the direct hook.
- **Semantic colour roles.** Model Inceptor's tokens on Apple's roles: label / secondary / tertiary / quaternary text; a system background stack plus a grouped background stack; a separator. Give every custom colour four values: light, dark, light high-contrast and dark high-contrast. That needs a `prefers-contrast: more` layer.
- **Apple's brand rule matches the design-DNA concept.** Brand expression lives in content, headings, the accent used sparingly, voice, and onboarding. Placement, sizing, navigation and modality stay conventional. This is a defensible default rule for Inceptor.
- **Concentric corners as tokens.** Encode them as `inner-radius = outer-radius − padding`, for example in CSS `calc()`, with a "fallback radius" for standalone components. Use a capsule (radius = height/2) for large standalone controls. Mapping derived from WWDC25 #356.
- The eight 2026 principles (Familiarity, Flexibility, Agency) are platform-neutral. They suit Inceptor's PRINCIPLES.md better than the glass-specific hierarchy/harmony/consistency triad.

### Gaps
- The HIG publishes no numeric layout margins for iOS, iPadOS or macOS. The commonly quoted 16/20 pt iPhone margins were not confirmed in a primary source.
- The tracking values table on the Typography page was beyond the fetched range, so it was not extracted.
- The systemGray–systemGray6 RGB values appear only as images on the Color page; macOS-specific system colour values were not extracted.
- Not verified in this pass: WCAG 2.2 SC 2.5.8 (target size minimum, believed to be 24×24 CSS px at AA) and SC 2.5.5 (44×44 at AAA). Confirm before citing them next to Apple's 44 pt.
- Whether newer SF Pro, SF Mono or New York downloads carry a different licence from the 2016 SF text: the Fonts page shows only the 2016 licences. Treat the prohibition on web embedding as applying to all of them unless Apple says otherwise.

---

## 2. What changed in the iOS/macOS 26 generation (2025) and 2026 (iOS/macOS 27, WWDC26), beyond glass

### Takeaway
The 2025 changes outside glass were these:
- Shapes are concentric (fixed, capsule, concentric).
- Typography is bolder and left-aligned in alerts and onboarding.
- System colours were re-tuned.
- Toolbars lost their backgrounds and became grouped.
- iOS gained a Search tab, and the tab bar floats and minimises on scroll.
- Action sheets now spring from their source control.
- Dividers were replaced by scroll-edge effects.

2026 brought refinement rather than a redesign. The HIG reintroduced design principles, updated tab-bar terminology, search as a tab, sidebar icon colours and scroll-edge effects, and refined guidance on brand colour. It added an iPhone Duo dual-display page and touch input on macOS. Claims about a transparency slider in iOS 27 come only from secondary press.

### Cited Findings

**iOS/macOS 26 (WWDC25, June 2025).** Source for this block: [WWDC25 #356](https://developer.apple.com/videos/play/wwdc2025/356/).
- Concentric shapes come in three types:
  - **Fixed**: a constant radius.
  - **Capsule**: radius equals half the container height.
  - **Concentric**: parent radius minus padding.
  - A standalone component uses "a concentric shape with a fallback radius."
  - On phone, use a capsule with extra margin near the screen edge. On iPad and Mac, use a concentric shape aligned with the window edge.
  - Watch for corners that feel "too pinched— or flared."
- macOS control sizes: Mini, Small and Medium controls stay rounded rectangles. Large and the new **X-Large** size are capsules.
- Typography: type is "now bolder and left-aligned to improve readability in key moments like alerts and onboarding."
- Action sheets: "it springs from the action itself" instead of rising from the bottom of the screen.
- Scroll edge effects "replac[e] hard dividers with subtle blur". **Soft** is the default on iOS and iPadOS; **hard** is used on macOS, for example for pinned table headers. "Apply one effect per view"; "scroll edge effects are not decorative."
- Sidebars are inset glass, and content scrolls beneath them. A "background extension" effect mirrors and blurs hero images under sidebars.
- Continuity across devices: iPhone is "a narrow, vertical layout", iPad is "the middle layer", and Mac is "a wide, expansive canvas". "you only need to design the anatomy of your app once." "When there's no clear shorthand, a text label is always the better choice."
- HIG updates on 2025-06-09 included:
  - Toolbars: "Added guidance for grouping bar items … incorporated navigation bar guidance."
  - Search fields: "Updated guidance for search placement in iOS."
  - Windows: "guidance for resizable windows in iPadOS."
  - Generative AI: a new page.

  — [HIG What's new](https://developer.apple.com/design/whats-new/)

**2026 (WWDC26 on 2026-06-08, and the autumn updates).** Source unless noted: [HIG What's new](https://developer.apple.com/design/whats-new/).
- 2026-03-24: Sheets got updated guidance for button placement; Scroll views added Look to Scroll for visionOS.
- 2026-06-08 (WWDC26):
  - "Reintroduced design principles."
  - Sidebars: "Updated guidance for sidebar icon colors, and clarified guidance for the adaptable sidebar style."
  - Scroll views: "Updated guidance for scroll edge effects."
  - Search fields: "refined guidance for search as a tab in iOS."
  - Tab bars: "Updated terminology and art."
  - Menus: "Updated guidance for menu item icons."
  - Generative AI: guidance on letting people refine results and on feedback during generation.
  - Siri was "Revised for Siri AI", and a new Snippets page was added.
  - Tools: Icon Composer 2 beta and SF Symbols 8 beta.
- 2026-09-09:
  - New page, "Designing for iPhone Duo": "device poses, dynamic layouts across dual displays, and toolbars and tab bars on the vertical axis."
  - Layout: "Updated guidance to reflect current best practices."
  - Branding: "Refined guidance for using brand color."
- 2026-09-17: iOS/iPadOS 27 and macOS 27 Figma kits with "updated components, system colors, and app icons."
- 2026-09-18: new bezels for "iPhone Duo and all the new iPhone 18 models."
- 2026-10-28:
  - Designing for macOS: "Added guidance for touch input."
  - Gestures: "Added guidance for gestures and touch input in macOS."
  - Pointing devices: "Added guidance for revealing hidden controls with touch on Mac."
- 2026-11-06: bezels for "MacBook Pro with PROLED XDR Display".
- Press accounts of iOS 27 **[secondary]**:
  - A readability-focused revision of Liquid Glass, not a redesign.
  - Lower default transparency.
  - Reworked sidebar corners on iPadOS and macOS.
  - A system setting or "slider" between clear and tinted glass.
  - A "Search or Ask" panel.

  — [TechTimes, 2026-06-08](https://www.techtimes.com/articles/317975/20260608/apple-liquid-glass-ios-27-wwdc-2026-brings-refinements-developers-must-adopt-today.htm) **[secondary]**; [YaryginTech](https://yarygintech.com/articles/wwdc-2026-ios-27-macos-27-improvements/) **[secondary]**; [MacRumors pre-WWDC guide](https://www.macrumors.com/guide/wwdc-2026-what-to-expect/) **[secondary]**

### Inferences
- **Touch on macOS.** Apple added touch guidance for macOS in October 2026 and ships a new MacBook Pro display. Inceptor must not assume "macOS means mouse-only". Desktop shells should use `any-pointer: coarse` or `pointer: coarse` and input events, not the platform name, to decide hit-target size.
- **iPhone Duo.** The dual-display "iPhone Duo" makes the `viewport-segment-*` env variables and the `horizontal-viewport-segments` / `vertical-viewport-segments` media features newly relevant on iOS. Apple's own guidance moves tab bars and toolbars to the vertical axis in some poses. Whether Safari exposes viewport segments on iPhone Duo is unverified (see Gaps).
- **Typography for 2025–26.** Bolder, left-aligned type for alerts, dialogs and onboarding is a cheap, platform-neutral change for Inceptor's dialog and onboarding components.
- **Hairline dividers.** "Replace hard dividers with a scroll-edge blur" can be reproduced cheaply with `mask-image` gradients or `backdrop-filter` on sticky headers. It must sit behind a `prefers-reduced-transparency` fallback.

### Gaps
- No primary Apple text describing an iOS 27 transparency or "glass intensity" setting was found in the HIG. Press reports on it are secondary and partly inconsistent.
- No primary data on whether iOS 27 changed Dynamic Type sizes. The Typography change log shows no 2026 entry, which suggests no change.
- The content of WWDC26 session #251 "Communicate your brand identity on iOS" and of "Principles of great design" was not read.
- Whether Safari or WKWebView exposes `viewport-segment` env variables on iPhone Duo was not found.

---

## 3. Platform-adaptive vs. brand-consistent UI: what the authorities recommend, the evidence, and what CSS can adapt cheaply

### Takeaway
Every primary source draws the same line:
- **Behaviour that belongs to the OS must match the host.** That covers scroll physics, text editing, back gestures, system dialogs, keyboard shortcuts, form controls and safe areas.
- **App chrome and identity can carry the brand.** That covers tab bars, colours, headline type and illustration, as long as placement, sizing and behaviour stay conventional.

Hard evidence that users penalise non-native visuals is thin and mixed. Evidence that they are hurt by *broken conventions* (unexpected placement, misbehaving controls) is stronger (NN/g). Most of the adaptation a web app needs is cheap CSS: safe areas, colour scheme, contrast, motion, transparency, pointer, display mode and system fonts. Per-platform components are needed only for window chrome, menus, back navigation and a few dialog conventions.

### Cited Findings

**Authorities**
- **Flutter.** It separates "Things that are behaviors of the OS environment (such as text editing and scrolling) and that would be 'wrong' if a different behavior took place" from "Things that are conventionally implemented in apps using the OEM's SDKs". Flutter adapts the first kind automatically and leaves the second to app design. Source for this block: [Flutter: Automatic platform adaptations](https://docs.flutter.dev/ui/adaptive-responsive/platform-adaptations).
  - Adapted automatically:
    - Page transitions: zoom on Android; on iOS a push with parallax, and bottom-up for full-screen dialogs.
    - Back: the OS back button on Android, an edge swipe on iOS.
    - Scroll physics: Android "stops more abruptly"; iOS has "more weight and dynamic friction".
    - Overscroll: a glow on Android, a bounce on iOS.
    - Scrollbars: often persistent on Android, transient on iOS.
    - Momentum stacking and tap-status-bar-to-top on iOS only.
    - Fonts: Roboto on Android, SF on iOS.
    - Icons: vertical overflow vs. horizontal overflow, and a back arrow with a stem vs. a chevron.
    - Haptics and text-selection gestures.
  - Bottom navigation: "tab bars are persistent across your app, they should match your own branding."
  - Text fields: "their design should follow platform conventions."
  - Alert dialogs "are tightly integrated with the operating system … we recommend that you follow platform conventions", using `AlertDialog.adaptive()`.
- **Ionic.** iOS devices get `ios` mode, Android gets `md`, and the `core` platform (everything else, i.e. desktop web) gets `md`. "The platform can be set to use any mode in the config." The `<html>` element gets a mode class (`.ios` or `.md`) for CSS overrides. The page aims to "match the device guidelines" and does not recommend a single mode for brand consistency. — [Ionic: Platform styles](https://ionicframework.com/docs/theming/platform-styles)
- **Apple.** Its stance is "feeling at home on the platform", expressing the brand "with familiar components" while "sizing, placement, and behavior continue to preserve a familiar experience". — [Apple HIG: Branding](https://developer.apple.com/design/human-interface-guidelines/branding). The 2026 principle Familiarity says: "Ground your experience in established physical and digital patterns." — [Apple HIG: Design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)
- **Google (Material).** Where differences in convention affect users' ability to understand the UI or complete tasks, adapt to the platform; where differences are less disruptive, adaptation is optional. This summary comes from search-result text for Material's "Cross-platform adaptation / When to adapt" page, which dates from the Material 2 era; the page was not fetched in full. — [Material: When to adapt](https://material.io/design/platform-guidance/cross-platform-adaptation.html)
- **NN/g** (Usability Heuristic #4, Rachel Krause, 2021-01-10):
  - Internal consistency is "within a product or a family of products".
  - External consistency is "established conventions in an industry or on the web at large".
  - Products "should also follow web-, platform-, and domain-specific conventions."
  - "designing something against conventions will add to your users' cognitive load … do this only if it's absolutely necessary to the task or will improve efficiency."
  - Examples of harm: a hamburger menu that opens as a modal rather than the expected side drawer, and a "Finish Later" button that moved position and was mis-clicked.

  — [NN/g: Consistency and Standards](https://www.nngroup.com/articles/consistency-and-standards/)
- **Microsoft.** Title bars should blend "with the rest of the window if possible", and window chrome follows strict platform rules (see §4). — [Microsoft Learn: Title bar](https://learn.microsoft.com/en-us/windows/apps/design/basics/titlebar-design)

**Evidence that users notice non-native patterns (thin)**
- Smashing Magazine (2015) notes Instagram's Android app did not follow Android standards yet "still feels convenient to users". — [Smashing: Approaches for multiplatform UI design adaptation](https://www.smashingmagazine.com/2015/09/approaches-for-multiplatform-ui-design-adaptation/) **[secondary, dated]**
- A PROFES 2019 user study found the user experience was better after an Ionic app was migrated to Android-native patterns. Known only via a search snippet. — [Springer, PROFES 2019](https://link.springer.com/10.1007/978-3-030-35333-9_9)
- A 2019 DroidCon NYC write-up ran blind usability tests of native, custom and mixed components on iOS and Android. It could not be read (HTTP 403), so its results are unknown. — [UX Planet: Gauging users' reactions to non-native UI](https://uxplanet.org/gauging-users-reactions-to-non-native-ui-81837084cc84)

**What CSS can adapt cheaply**
- `env()` variables. Source for this block: [MDN: env()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env) (last modified 2026-11-10).
  - `safe-area-inset-*` is 0 in a rectangular viewport.
  - `safe-area-max-inset-*` gives the static maximum when dynamic UI is retracted.
  - `titlebar-area-x/y/width/height` apply with the `window-controls-overlay` `display_override`.
  - `keyboard-inset-*` comes from the VirtualKeyboard API.
  - `viewport-segment-*` applies to foldable or dual-screen devices.
  - `preferred-text-scale` is "The user's preferred font scaling factor, a number set in browser or OS-level preferences".
  - Baseline "Widely available … since January 2020". "Some parts of this feature may have varying levels of support."
  - Example: `padding-bottom: calc(1em + env(safe-area-inset-bottom))`.
- `viewport-fit=cover` in the viewport meta tag is required before content renders under the notch, after which the `safe-area-inset-*` variables apply. — [web.dev Learn PWA: App design](https://web.dev/learn/pwa/app-design)
- `@media (display-mode: standalone)` targets the installed app, for example to show an in-app back button; `(display-mode: browser)` targets the browser tab, for example for an install prompt. — [web.dev Learn PWA: App design](https://web.dev/learn/pwa/app-design)
- `prefers-contrast` takes the values `no-preference`, `more`, `less` and `custom`. `custom` matches users of `forced-colors: active`. It has been Baseline "Widely available … since May 2022". — [MDN: prefers-contrast](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-contrast)
- `prefers-reduced-transparency: reduce` maps to:
  - macOS: "System Settings > Accessibility > Display > Reduce transparency"
  - iOS: "Settings > Accessibility > Display & Text Size > Reduce Transparency"
  - Windows: "Settings > Personalization > Colors > Transparency effects"

  It is **Experimental, "Limited availability … not Baseline"** as of 2026-04-20. — [MDN: prefers-reduced-transparency](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-transparency)
- web.dev also lists these cheap adaptations — [web.dev Learn PWA: App design](https://web.dev/learn/pwa/app-design):
  - `prefers-color-scheme` and `prefers-reduced-motion`.
  - `user-select: none` only on UI chrome: "Do not disable user selection on all content, only on UI elements."
  - `overscroll-behavior-y: contain` to stop accidental pull-to-refresh.
  - `accent-color` for native form controls.
  - Theme colour that can differ for light and dark.
  - A system font stack.
- Microsoft: to get Segoe UI Variable in HTML, "optical scaling is also automatic, but you will need to specify the Segoe UI Variable font in CSS". In other words, generic `system-ui` is not guaranteed to resolve to the Variable family. — [Microsoft Learn: Typography in Windows](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/typography)

### Inferences
- **Proposed Inceptor rule: "adapt behaviour and chrome, keep identity."**
  - Always adapt (cheap, CSS or runtime): safe areas, light/dark, contrast, motion, transparency, `pointer`/`hover`, `display-mode`, native form controls via `accent-color`, platform keyboard shortcuts, the window title, text scale in rem.
  - Adapt per shell with small components: window chrome (title bar and caption buttons), app menus, the back affordance (an in-app back button in standalone mode on iOS, since there is no browser back there), and Cancel/Done placement in dialogs.
  - Keep brand-consistent: colour palette (accent used sparingly), headline typeface, illustration, voice and the information architecture.
- **Things not to imitate on the web.**
  - iOS-style bounce scrolling or a JavaScript scroll-physics library. The browser or WebView already gives native physics, which is exactly the behaviour Flutter says must match the OS.
  - Fake native controls drawn in custom CSS. Prefer native `<select>`, date inputs and checkboxes styled with `accent-color`.
- **Platform fonts.** A safe stack is `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI Variable Text", "Segoe UI", Roboto, …`. It renders SF on Apple, Segoe on Windows and Roboto on Android without distributing any font, so the licence is respected. Inceptor's design DNA can offer "system" as a body-font option and keep a self-hosted brand face for headings, following Apple's custom-headline / system-body advice.
- **Bottom tab bars.** A web app shown as an installed PWA or Tauri Android app should put a bottom tab bar (3–5 single-word items, labels always shown) on compact widths and a sidebar on wide widths. That matches Apple's tab-bar-to-sidebar pattern and Material's navigation bar to navigation rail. The tab-bar colours can be on-brand (Flutter's view).

### Gaps
- No dedicated NN/g article on cross-platform consistency or native vs. web look was found. NN/g evidence here is limited to the general heuristic.
- No rigorous, recent quantitative study isolates user penalties for non-native back navigation, tab bars, scroll physics or form controls. The available studies are old or unreadable (403).
- Microsoft Fluent 2 "cross-platform" guidance (for example, Fluent for iOS and Android vs. web) was not read.
- Current per-browser support for `prefers-reduced-transparency` (whether Safari or Chrome ship it unflagged in late 2026) was not extracted from MDN's compatibility table.
- The `pointer` / `any-pointer` / `hover` media features are well known but were not separately fetched this pass.

---

## 4. Desktop conventions for packaged web apps (Tauri/Electron): Windows, macOS, Linux; what Tauri provides

### Takeaway
Tauri v2 exposes most native-look levers declaratively:
- macOS: `titleBarStyle` (Visible, Transparent or Overlay), `hiddenTitle` and `trafficLightPosition`.
- `windowEffects`: Mica and Tabbed on Windows 11, Acrylic and Blur on Windows 10/11, vibrancy materials on macOS, and **Liquid Glass on macOS 26+**. None are supported on Linux.
- Native menus.

Removing OS decorations is possible, but "on macOS … using a custom titlebar will also lose some features provided by the system". The safest default is a native or overlay title bar with platform-correct shortcuts and menus.

Windows has precise title-bar specifications (32 px, or 48 px with search or account; 16 px icon; Segoe UI Variable caption text). GNOME uses header bars, with actions at the start, the title in the centre, menus at the end and always some draggable space.

### Cited Findings

**Windows (Fluent).** Source for title-bar items: [Microsoft Learn: Title bar](https://learn.microsoft.com/en-us/windows/apps/design/basics/titlebar-design) (ms.date 2024-07-31; updated_at 2026-07-14).
- Height: "The standard title bar has a height of 32px." Increase it to **48px** when the title bar holds a search box (centred) or a person picture (left of the caption controls).
- Background: Mica by default, but "we recommend that title bars blend with the rest of the window".
- Inactive windows: "All title bar elements should be semi-transparent when the window is inactive."
- Theme changes: support high-contrast themes (`SystemColors`) and light/dark.
- Behaviour: all empty space is draggable; right-click shows the system window menu; double-click toggles maximise.
- Window icon: 16×16 px, placed 16 px from the edge and vertically centred (8 px margins at 32 px).
- Window title: 16 px from the icon, set in Segoe UI Variable "caption" style, truncated with an ellipsis, and responsive to text scaling. "The icon and caption buttons … should always be fully visible."
- Custom caption buttons use Segoe Fluent Icons E921 (minimise), E922 (maximise), E923 (restore) and E8BB (close), with full-bleed backplates and rest, hover, pressed and inactive states.
- Back button: E830.
- Tabs as the main element: "use the title bar space and keep caption controls anchored to the right."
- Typography, from [Microsoft Learn: Typography in Windows](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/typography) (updated_at 2026-07-14):
  - Segoe UI Variable has a `wght` axis from 100 to 700 and an automatic `opsz` axis for 8–36 pt.
  - Type ramp in epx, size/line height:
    - Caption 12/16
    - Body 14/20
    - Body Strong 14/20 semibold
    - Body Large 18/24
    - Subtitle 20/28
    - Title 28/36
    - Title Large 40/52
    - Display 68/92
  - Minimum values: "14px Semibold, 12px Regular".
  - "Use sentence casing for all UI text, including titles."
  - "Bold and Italic styles are not part of the Windows type ramp. Use Semibold instead of Bold."
  - Line length of 50–60 characters.
  - Selawik is an open-source font metric-compatible with Segoe UI "for apps on other platforms that don't want to bundle Segoe UI".

**macOS**
- Standard ⌘ shortcuts and the Control, Option, Shift, Command modifier order are listed in §1. — [Apple HIG: Keyboards](https://developer.apple.com/design/human-interface-guidelines/keyboards)
- Avoid controls at the bottom of a window and content behind the camera housing. — [Apple HIG: Layout](https://developer.apple.com/design/human-interface-guidelines/layout)
- macOS controls use the Mini, Small, Medium, Large and X-Large sizes, with capsules for Large and X-Large. The default hit target is 28×28 pt, with a 20×20 pt minimum. — [WWDC25 #356](https://developer.apple.com/videos/play/wwdc2025/356/); [Apple HIG: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)

**Tauri v2 configuration.** Source for this block: [Tauri v2 config reference](https://v2.tauri.app/reference/config/).
- `decorations` (default true): "Whether the window should have borders and bars."
- `transparent`: whether the window is transparent; on Windows, `noRedirectionBitmap` avoids a white flash.
- `titleBarStyle` (default `Visible`, macOS only):
  - `Transparent`: "the window background color is shown instead."
  - `Overlay`: "Shows the title bar as a transparent overlay over the window's content." Caveats: the title-bar height varies by OS version, a custom drag region is needed, the window can't be dragged while unfocused, and the title colour follows the system theme.
- `hiddenTitle`: hides the title on macOS.
- `trafficLightPosition`: "The position of the window controls on macOS". It requires `titleBarStyle: Overlay` and `decorations: true`.
- `windowEffects` requires a transparent window and is unsupported on Linux.
  - macOS: vibrancy materials such as `titlebar`, `sidebar` and `hudWindow`; `liquidGlassRegular` and `liquidGlassClear` on macOS 26.0+, falling back to the material on macOS 15 and below. Only on macOS: `state` (`followsWindowActiveState`, `active` or `inactive`) and `radius`.
  - Windows 11: `mica`, `micaDark`, `micaLight` and `tabbed*`.
  - Windows 10/11: `acrylic`. Windows 7/10/11 22H1: `blur`. Both have degraded performance while resizing or dragging.
- `shadow`: on Windows, `true` gives undecorated windows a 1 px white border (rounded on Windows 11). Unsupported on Linux.
- `theme`: Light or Dark; defaults to the system theme. Implemented only on Windows and macOS 10.14+.
- `app.macOSPrivateApi`: "No-op in Tauri 2.12.1+ because the APIs are always enabled now."
- window-vibrancy crate functions — [GitHub: tauri-apps/window-vibrancy](https://github.com/tauri-apps/window-vibrancy):
  - `apply_blur`: Windows 7/10/11 22H1
  - `apply_acrylic`: Windows 10/11
  - `apply_mica`: Windows 11
  - `apply_vibrancy`: macOS 10.10+
  - `apply_liquid_glass`: macOS 26+
  - Linux: "the compositor on the end user's system controls blur and any vibrancy effects", so it is unsupported.
  - Setup: `html, body { background: transparent }` plus `"transparent": true`.
- Custom title bars — [Tauri v2: Window customization](https://v2.tauri.app/learn/window-customization/):
  - Set `decorations: false`, add a `data-tauri-drag-region` element, and grant the `core:window:allow-start-dragging` / minimize / toggle-maximize / close permissions.
  - `data-tauri-drag-region` "will only work on the element to which it is directly applied."
  - On Windows, CSS `app-region: drag` supports touch and pen dragging.
  - Manual implementation: double-click (`e.detail === 2`) calls `toggleMaximize()`.
  - "on macOS, using a custom titlebar will also lose some features provided by the system." A transparent title bar (`TitleBarStyle::Transparent`) is suggested to keep native functions.
- Menus — [Tauri v2: Window menu](https://v2.tauri.app/learn/window-menu/):
  - On macOS all top-level entries must be submenus, and "the first submenu will always become the application's about menu, regardless of its text label."
  - Predefined items: Copy, Cut, Paste, Undo, Redo, SelectAll and Separator. macOS injects "Writing Tools" into the menu that contains Copy.
  - Accelerators are shown as `Ctrl+…` strings.
  - JS menu objects must be closed explicitly; `await using` needs Tauri 2.12+.
- A third-party plugin, `tauri-plugin-decorum`, offers an overlay title bar on Windows and macOS and inset traffic lights. It expects `hiddenTitle: true` and `titleBarStyle: overlay`. — [lib.rs: tauri-plugin-decorum](https://www.lib.rs/crates/tauri-plugin-decorum) **[secondary / third-party]**

**Linux (GNOME)** — [GNOME HIG: Header bars](https://developer.gnome.org/hig/patterns/containers/header-bars.html)
- Header bars "span the top of windows" and handle dragging and window management.
- Main actions ("new", "add", "open", "back") go at the start; the window heading or a view switcher goes in the centre; menus go at the end.
- Keep the number of controls small; give every primary control a tooltip.
- "Always ensure that there is some blank space in the header bar to allow it to be dragged."
- Buttons are flat (no background or border) where possible; avoid label-only buttons in primary header bars.
- Built with libadwaita `AdwHeaderBar` and GTK 4 `GtkHeaderBar`.

### Inferences
- **Recommended Tauri defaults per OS** for Inceptor templates:
  - **macOS**:
    - Keep `decorations: true` with `titleBarStyle: "Overlay"` and `hiddenTitle: true`.
    - Pad the web header by the traffic-light area. There is no env() for it on Tauri, so use a fixed, tested inset or `trafficLightPosition`.
    - Build a real app menu: first submenu = app name with About/Settings ⌘,/Hide ⌘H/Quit ⌘Q, then Edit with the predefined items so ⌘C/⌘V/⌘Z work in the WebView.
    - Optionally use the `sidebar` vibrancy material, or `liquidGlass*` on macOS 26+, with an opaque fallback.
  - **Windows**:
    - Keep native decorations, or build a custom 32 px title bar that follows Microsoft's specification: caption buttons on the right with E921/E922/E8BB, draggable empty space, semi-transparent when inactive, and 48 px if it holds search or an avatar.
    - Use the `mica` effect on Windows 11 only, with a solid fallback, and use Ctrl shortcuts.
    - Name `"Segoe UI Variable Text"` explicitly in the font stack.
  - **Linux**: keep native decorations (no effects API), use opaque backgrounds, and follow header-bar placement if drawing a custom bar.
- **Shortcuts.** Map the shortcut layer once (⌘ on macOS, Ctrl elsewhere) from a single keymap. Never override ⌘Q, ⌘W, ⌘H, ⌘M or ⌘, on macOS, or the Ctrl equivalents.
- **Desktop density.** The macOS and Windows type ramps (13 px and 14 px body) are denser than the iOS ramp (17 px body). Desktop shells can use a denser density token while keeping the same brand type pairing.
- **Electron.** It was not researched in this pass. The same conventions apply, but Electron-specific APIs (`titleBarStyle: 'hiddenInset'`, `titleBarOverlay`, `vibrancy`, `backgroundMaterial`) need separate verification.

### Gaps
- Electron documentation (titleBarOverlay, backgroundMaterial "mica", vibrancy) was not fetched.
- The standard title-bar height and traffic-light inset on macOS 26/27 (in pt) were not found in a primary source. Tauri notes that the Overlay height "varies by OS version".
- Microsoft's Mica usage guidance page (when to use Mica vs. Mica Alt vs. Acrylic) was not fetched. Only the title-bar page's "default background is Mica" is cited.
- KDE/Plasma conventions were not researched.
- Whether Tauri accelerators accept a `CmdOrCtrl` token was not stated on the menu page; confirm in the API reference.

---

## 5. PWA platform guidance: installability, standalone display, theme-color, splash screens, and iOS limits still relevant in 2026

### Takeaway
On iOS/iPadOS 26+, every site added to the Home Screen opens as a standalone web app by default, even without a manifest. However:
- only the `standalone` and `browser` display modes exist;
- there is no install prompt and no `beforeinstallprompt`;
- splash screens still need `apple-touch-startup-image`;
- maskable icons are ignored;
- push and badging work only once the app is installed;
- background sync and fetch are absent.

On Android WebView, used by Tauri Android, `env(safe-area-inset-*)` only became reliable around WebView M136–M140. That matters because Android 15+ enforces edge-to-edge.

### Cited Findings
- iOS facts below are from [FIRT: iOS PWA compatibility notes](https://firt.dev/notes/pwa-ios/) (last updated 2026-10-13). This is Maximiliano Firtman's independent tracker **[secondary but specialist]**.
  - **iOS 26 behaviour.** "Since iOS and iPadOS 26, sites added to the Home Screen open as web apps by default, even without a manifest or the `apple-mobile-web-app-capable` meta tag." Users can choose a bookmark instead.
  - **Display modes.** `standalone` and `browser` are supported. `minimal-ui` falls back to `browser`, and `fullscreen` falls back to `standalone`. The `black-translucent` status-bar meta tag "is still the only way to get a fullscreen app".
  - **Theme colour.** Manifest `theme_color` has been supported since iOS 15.0. The `theme-color` meta tag replaces `apple-mobile-web-app-status-bar-style`, which is deprecated since 15.0.
  - **Splash screens.** "`apple-touch-startup-image` is still the only way to define splash screens", and it requires the `apple-mobile-web-app-capable` meta tag.
  - **Icons.** Manifest icons have been supported since 15.4, and SVG icons in the manifest since 26.0. "Maskable and monochrome icons: not supported". An `apple-touch-icon` link overrides manifest icons.
  - **Push and badging.**
    - Web Push since 16.4, installed apps only.
    - Declarative Web Push since 18.4, installed apps only, with no service worker needed.
    - App Badging since 16.4, installed apps only.
    - Screen Wake Lock since 16.4 (18.4 for installed apps).
  - **Unsupported.** Background Sync, Periodic Background Sync, Background Fetch, `beforeinstallprompt` / `appinstalled`, any install prompt or banner, Web Bluetooth, WebSerial, WebNFC, WebHID, Vibration and others.
  - **iOS 27.** Static Routing for Service Workers "is supported since 27.0"; no other iOS 27 notes.
- An Apple Developer Forums thread reports that adding a PWA to the Home Screen takes "at least five taps" under iOS 26. — [Apple Developer Forums #801602](https://developer.apple.com/forums/thread/801602) **[secondary / forum]**
- Additional guidance from [web.dev Learn PWA: App design](https://web.dev/learn/pwa/app-design):
  - The display fallback chain is fullscreen → standalone → minimal-ui → browser; `display_override` customises it.
  - Theme colour sets the desktop title bar and the mobile status bar. It can vary by scheme, but "you can't use images, or gradients … just plain colors."
  - The background colour fills the window before CSS loads.
  - Icons should be "platform-agnostic" because each OS applies its own mask.
  - The `<title>` becomes the window title, so update it on route changes.
  - Desktop PWA windows "can be as small as 200 by 100 pixels".
  - "Safari on iOS and iPadOS doesn't support Minimal UI mode for PWAs."
- Desktop installed PWAs can use `window-controls-overlay` through `display_override`, which exposes `env(titlebar-area-*)`. — [MDN: env()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env)
- Android edge-to-edge and WebView insets (search-result summaries; pages not fetched in full):
  - Android 15 (API 35) enforces edge-to-edge for apps targeting SDK 35+, with an opt-out via `windowOptOutEdgeToEdgeEnforcement`.
  - WebView M136 added `displayCutout()` and `systemBars()` support through CSS safe-area insets, for fullscreen WebViews only. Keyboard (IME) insets arrived in M139.
  - WebView versions below 140 had a bug returning incorrect `env(safe-area-inset-*)` values.
  - Insets have been reported as non-zero on Android WebView even with `viewport-fit=contain`.

  — [Android Developers: Understand window insets in WebView](https://developer.android.com/develop/ui/views/layout/webapps/understand-window-insets); [Chromium: Android WebView & Insets](https://chromium.googlesource.com/chromium/src/+/6f5bc048e043a8868bf6450caa992284f63a94de/android_webview/docs/insets.md); [Capacitor edge-to-edge guide](https://dev.to/capawesome/capacitor-edge-to-edge-safe-areas-the-complete-guide-k30) **[secondary]**

### Inferences
- **Inceptor PWA head template should include:**
  - `<meta name="viewport" content="…, viewport-fit=cover">`
  - two `theme-color` metas with `media="(prefers-color-scheme: …)"`
  - a manifest with `display: "standalone"` (consider `display_override: ["window-controls-overlay"]` for desktop)
  - a PNG `apple-touch-icon` (180 px is the usual size; not verified this pass)
  - optional `apple-touch-startup-image` splash links
  - `@media (display-mode: standalone)` styles that add an in-app back affordance on iOS, where there is no browser chrome or hardware back
- **Install UX.** iOS has no `beforeinstallprompt`, so an "Install" button only works on Chromium. iOS needs instructional UI (Share → Add to Home Screen). Gate any push or badge features behind "installed and permission granted" on iOS.
- **Tauri Android.** Treat `env(safe-area-inset-*)` as unreliable on old WebViews. Keep a fallback such as `env(safe-area-inset-top, 24px)`, or a native-injected CSS variable as Capacitor does, and test on WebView < 140.

### Gaps
- Apple's own WebKit release notes for iOS 26/27 web-app changes were not read directly. The iOS 26 "open as web app by default" claim rests on FIRT, a specialist secondary source.
- Whether Tauri v2 Android injects its own safe-area variables or handles edge-to-edge insets was not found in Tauri docs.
- EU-specific iOS web-app behaviour under the DMA in 2026 was not covered by the sources read.
- Storage quota and eviction rules for installed iOS web apps in 2026 were not described in the sources read.
- The `apple-touch-icon` and splash image sizes for the iPhone 17/18 and iPhone Duo generation were not extracted.
