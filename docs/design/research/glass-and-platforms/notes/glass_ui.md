# Glass UI as of December 2026: Apple Liquid Glass, web glassmorphism, and shipping glass safely in Inceptor

Research date: 2026-12-04. Labels used below: "primary" means Apple, Microsoft, W3C, MDN or browser-compat-data text read directly. "Search summary" means only a search-engine summary was seen and the page was not fetched. "Computed" means I worked out the number myself; the method is stated with it.

---

## 1. What Apple's Liquid Glass is, what the HIG says, and what changed after launch

### Takeaway
Apple's HIG puts Liquid Glass in a separate functional layer for controls and navigation that floats above content, and says not to use it in the content layer. It asks for sparing use, offers two variants (regular, the default, for anything with significant text; clear only over rich media, with a 35% dark dimming layer when the media is bright), and wants colour reserved for the background of primary actions. After launch Apple steadily made the glass more opaque:
- extra frost in beta (Jul 2025)
- a Clear/Tinted toggle in iOS 26.1 (Oct 2025)
- in iOS 27 (announced 8 Jun 2026): a clear-to-tinted slider, stronger default diffusion, darkened edges, and a uniform toolbar under scrolled content

### Cited Findings
**HIG Materials page (primary; change log shows 9 Jun 2025 "Added guidance for Liquid Glass" and 9 Sep 2025 "Updated guidance for Liquid Glass", with no 2026 entry as of 4 Dec 2026)**
- Apple platforms have two kinds of material, Liquid Glass and standard materials. Liquid Glass presents "controls and navigation without obscuring underlying content". Standard materials "help with visual differentiation within the content layer." — [Apple HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- "Liquid Glass forms a distinct functional layer for controls and navigation elements — like tab bars and sidebars — that floats above the content layer." — [Apple HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- "Don't use Liquid Glass in the content layer… including it in the content layer can result in unnecessary complexity and a confusing visual hierarchy. Instead, use Standard materials for elements in the content layer, such as app backgrounds." The one exception is transient interactive controls such as sliders and toggles, which take on glass only while someone is using them. — [Apple HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- "Use Liquid Glass effects sparingly… overusing this material in multiple custom controls can provide a subpar user experience by distracting from that content. Limit these effects to the most important functional elements in your app." — [Apple HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- The variants:
  - **Regular** "blurs and adjusts the luminosity of background content to maintain legibility". Most system components use it. Use it "when background content might create legibility issues, or when components have a significant amount of text, such as alerts, sidebars, or popovers."
  - **Clear** "is highly translucent" and is meant for "components that float above media backgrounds — such as photos and videos". HIG: "Only use clear Liquid Glass for components that appear over visually rich backgrounds."
  - Source: [Apple HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- Dimming rule for clear glass: "If the underlying content is bright, consider adding a dark dimming layer of 35% opacity." No dimming is needed if the content is already dark, or if AVKit playback controls supply their own. — [Apple HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- "Scroll edge effects further enhance legibility by blurring and reducing the opacity of background content." — [Apple HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- How the variants respond to settings: both "can differ in response to certain system settings, like if people choose a preferred look for Liquid Glass in their device's settings, or turn on accessibility settings that reduce transparency or increase contrast." — [Apple HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- Standard materials:
  - "Thicker materials, which are more opaque, can provide better contrast for text and other elements with fine features."
  - iOS has four: ultra-thin, thin, regular (default) and thick.
  - "avoid using quaternary [vibrancy] on top of the thin and ultraThin materials, because the contrast is too low."
  - Source: [Apple HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)

**HIG Color page (primary; change log: 16 Dec 2025 "Updated guidance for Liquid Glass")**
- "By default, Liquid Glass has no inherent color, and instead takes on colors from the content directly behind it." Tinting gives "colored or stained glass" and is "the approach the system uses for prominent button styling." — [Apple HIG: Color](https://developer.apple.com/design/human-interface-guidelines/color)
- On small elements such as toolbars and tab bars, symbols and text "follow a monochromatic color scheme, becoming darker when the underlying content is light, and lighter when it's dark." "Liquid Glass appears more opaque in larger elements like sidebars to preserve legibility over complex backgrounds." — [Apple HIG: Color](https://developer.apple.com/design/human-interface-guidelines/color)
- "Apply color sparingly… To emphasize primary actions, apply color to the background rather than to symbols or text… Refrain from adding color to the background of multiple controls." — [Apple HIG: Color](https://developer.apple.com/design/human-interface-guidelines/color)
- "Although colorful content might intermittently scroll underneath controls, make sure its default or resting state — like the top of a screen of scrollable content — maintains clear legibility." — [Apple HIG: Color](https://developer.apple.com/design/human-interface-guidelines/color)
- Custom colours need light and dark variants "and an increased contrast option for each variant". "Even if your app ships in a single appearance mode, provide both light and dark colors to support Liquid Glass adaptivity." — [Apple HIG: Color](https://developer.apple.com/design/human-interface-guidelines/color)

**HIG Accessibility page (primary; last changed 9 Jun 2025)**
- Minimum contrast follows WCAG AA: 4.5:1 for text up to 17 pt, and 3:1 for 18 pt or for bold text. "If your app doesn't provide this minimum contrast by default, ensure it at least provides a higher contrast color scheme when the system setting Increase Contrast is turned on." The page names both WCAG and APCA. — [Apple HIG: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)

**Apple developer docs (primary)**
- "Reduce your use of custom backgrounds in controls and navigation elements", because they "might overlay or interfere with Liquid Glass or other effects… such as the scroll edge effect." — [Apple: Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass)
- "people can choose a preferred look for Liquid Glass in their device's settings, or turn on accessibility settings that reduce transparency or motion… These settings can remove or modify certain effects." Apple asks developers to test custom elements under every combination. — [Apple: Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass)
- "avoid overcrowding or layering Liquid Glass elements on top of each other." Custom glass shapes should be combined in a `GlassEffectContainer` for "rendering performance". — [Apple: Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass)
- Opt-out: the `UIDesignRequiresCompatibility` Info key keeps the pre-26 look. Infinum reads this as roughly a one-year opt-out window. — [Apple: Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass); [Infinum, 12 Jun 2025](https://infinum.com/blog/apples-ios-26-liquid-glass-sleek-shiny-and-questionably-accessible/)
- Launch press release (9 Jun 2025): Liquid Glass is "translucent and behaves like glass in the real world". Its colour "is informed by surrounding content". It "uses real-time rendering and dynamically reacts to movement with specular highlights". "Controls are crafted out of Liquid Glass and act as a distinct functional layer that sits above apps." — [Apple Newsroom, 9 Jun 2025](https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/)

**Post-launch timeline**
- 7 Jul 2025: after feedback on the first developer beta, Apple added more frost. 22 Jul 2025: beta 4 reversed some beta 3 changes. — [Wikipedia: Liquid Glass](https://en.wikipedia.org/wiki/Liquid_Glass), citing [The Verge](https://www.theverge.com/news/700066/apple-liquid-glass-frosted-ios-26-developer-beta) and [MacRumors](https://www.macrumors.com/2025/07/22/apple-liquid-glass-ios-26-beta-4/)
- Oct 2025, iOS 26.1 (first in beta 4 on 20 Oct 2025): Settings > Display & Brightness > Liquid Glass offers **Clear** (the default, same as 26.0) or **Tinted**, which raises opacity and adds contrast across the OS, including Lock Screen notifications. — [MacRumors, 20 Oct 2025](https://www.macrumors.com/2025/10/20/ios-26-1-liquid-glass-toggle/); [9to5Mac, 20 Oct 2025](https://9to5mac.com/2025/10/20/ios-26-1-beta-4-adds-new-setting-to-tone-down-liquid-glass-transparency/) (search summary). Six Colors (fetched) confirms the option.
- Six Colors (Glenn Fleishman, 24 Nov 2025):
  - Tinted "reduces transparency a little—it varies by element and layer—and increases contrast slightly". Clear vs Tinted is "only a slight distinction".
  - Reduce Transparency and Increase Contrast "provided the only real ways to mitigate Liquid Glass" in the fall 2025 releases.
  - "In Tahoe, enabling Increase Contrast also forces Reduce Transparency to turn on and locks it in that state."
  - Source: [Six Colors](https://sixcolors.com/post/2025/11/soaping-up-liquid-glass-less-transparency-more-contrast/)
- 8 Jun 2026, WWDC 2026: iOS 27 adds a slider so users can "precisely choose between an opaque tinted and a clear appearance". Default rendering changes "for stronger contrast". App icons get a new rendering pipeline. — [9to5Mac, 8 Jun 2026](https://9to5mac.com/2026/06/08/apple-updates-liquid-glass-ui-in-ios-27-with-new-slider-to-customize-how-it-looks/)
- MacRumors on iOS 27 (Hartley Charlton, 10 Jun 2026):
  - the material "more effectively diffuses complex content"
  - "darkened edge" plus "brighter specular highlights"
  - the slider runs "from ultra clear to fully tinted"
  - glass adapts to Reduce Transparency and Increase Contrast
  - when content scrolls under floating bars, "a uniform toolbar appears across the top to keep text legible"
  - existing apps get most of this without recompiling
  - Source: [MacRumors](https://macrumors.com/2026/06/10/how-liquid-glass-is-changing-in-ios-27)
- Other iOS 27 claims (search summary only):
  - the gyroscope-driven specular shimmer from iOS 26 seems to be gone in the first iOS 27 beta
  - macOS 27 "Golden Gate" gets the slider too
  - Bloomberg reports no major reversal, only refinement
  - Sources: [iDropNews](https://www.idropnews.com/news/apple-fixes-liquid-glass-ios-27-macos-golden-gate/265049/); [TechRadar](https://www.techradar.com/phones/ios/liquid-glass-isnt-going-anywhere-in-ios-27-but-theres-good-news-for-its-readability); [Tom's Guide](https://www.tomsguide.com/phones/iphones/ios-27-has-a-bunch-of-changes-including-a-refined-liquid-glass-design-but-how-much-has-changed-from-ios-26)
- Nov 2026: according to headlines only (not read), the iOS 27.3 beta tests a "softer" Liquid Glass with navigation-bar edges that fade gradually. — [MacRumors, 17 Nov 2026](https://macrumors.com/2026/11/17/apple-tests-softer-side-of-liquid-glass); [iPhone in Canada](https://iphoneincanada.ca/2026/11/17/apple-softer-liquid-glass-design-ios-27-3-beta) (search summary, unverified)

### Inferences
- Apple's own rules map well onto a web template:
  - glass only on the chrome and overlay layer (header, nav, tab bar, menus, popovers, toasts, media controls)
  - never on cards, page backgrounds, tables or forms
  - "regular" (frosted, fairly opaque) as the default
  - "clear" only over imagery or video, with a dark scrim when that imagery is bright
- Every post-launch change moved toward more opacity, more contrast and more user control. A template that ships glass in December 2026 should start from Apple's current (more opaque) behaviour, not the June 2025 demo look. It should also give users a way to switch glass to solid.
- Apple says contrast must be met by default or at least under Increase Contrast. The Inceptor rule (4.5:1 in light and dark by default) is stricter, and that is appropriate because the web cannot reliably detect Reduce Transparency (see §3).

### Gaps
- The HIG Materials page has no 2026 change-log entry, so I found no official HIG text describing the iOS 27 slider, darkened edges or uniform toolbar. The iOS 27 details come from press coverage (MacRumors and 9to5Mac, both fetched).
- Apple publishes no blur radius, tint opacity or luminosity numbers for Liquid Glass. The only number in the HIG is the 35% dimming layer for clear glass.
- I did not find the WWDC 2025 session pages ("Meet Liquid Glass", "Get to know the new design system") or the iOS 27 developer release notes as primary sources.

---

## 2. Usability and accessibility critiques, and the concrete guidance they give

### Takeaway
The critiques agree: translucency over unknown content lowers legibility, measured contrast fell as low as 1.5:1 in early beta, motion and moving targets hurt predictability, and the accessibility toggles only partly help. Their concrete advice: keep critical text and controls off blur, offer a high-contrast or solid alternative, test with the accessibility settings on, and do not rely on automated checkers for translucent surfaces.

### Cited Findings
- NN/g, "Liquid Glass Is Cracked, and Usability Suffers in iOS 26" (Raluca Budiu, 10 Oct 2025):
  - text over photos has low contrast. Mail shows "Text on top of text creates an illegible mess".
  - floating bars compete with content. Carousel dots morph into a search bar, and tabs "bubble and wiggle". "Motion for motion's sake is not usability."
  - "changing the size and location of a target makes the interface harder to learn". Floating buttons "work best when they stand out clearly".
  - verdict: "Apple is prioritizing spectacle over usability."
  - Source: [NN/g](https://www.nngroup.com/articles/liquid-glass/)
- Infinum (Davor Naumoski, 12 Jun 2025), from internal beta testing with no published method or screen list:
  - "We clocked 1.5:1 in places, and the bar is 4.5:1."
  - advice: build high-contrast alternatives, don't put critical content (buttons, text, controls) on blur, test with accessibility settings on, use VoiceOver, Accessibility Inspector and WCAG checkers, and test with users who have accessibility needs
  - Source: [Infinum](https://infinum.com/blog/apples-ios-26-liquid-glass-sleek-shiny-and-questionably-accessible/)
- Infinum on what the settings do: Reduce Transparency makes glass "frostier and more opaque". Increase Contrast uses high-contrast black or white for key elements and adds borders. Reduce Motion tones down animations. Infinum calls these "a solid baseline" but not full accessibility. — [Infinum](https://infinum.com/blog/apples-ios-26-liquid-glass-sleek-shiny-and-questionably-accessible/)
- Six Colors (24 Nov 2025) recommends using Accessibility display options on top of Tinted "to get the best outcome". It says the Tahoe Dock outline is illegible under Liquid Glass and "Only using Increase Contrast provides what I'd like there." — [Six Colors](https://sixcolors.com/post/2025/11/soaping-up-liquid-glass-less-transparency-more-contrast/)
- Jakob Nielsen, as quoted by Fast Company: low-vision users are hurt most, and "the automated accessibility tests we have today can't examine complex transparencies like this". — [Fast Company](https://fastcompanyme.com/?p=41660) (search summary, not fetched)
- Craig Hockenberry is quoted saying that Reduce Transparency will not fix all Liquid Glass problems. A MacRumors how-to says Reduce Transparency darkens translucent areas but "doesn't completely eliminate all translucent elements". — [MacRumors how-to](https://www.macrumors.com/how-to/ios-reduce-transparency-liquid-glass-effect/); [Michael Tsai blog roundup](https://mjtsai.com/blog/?p=49670) (search summary)
- Early press reaction (Jun 2025): designers found the look attractive but hard to read, especially in low-contrast conditions such as direct sunlight, and many compared it to Windows Vista and Aero. — [Wired, 10 Jun 2025](https://www.wired.com/story/designers-react-to-apple-liquid-glass/); [USA Today, 10 Jun 2025](https://www.usatoday.com/story/tech/2025/06/10/liquid-glass-apple-design-reactions/84131961007/) (via Wikipedia's timeline)
- Opinion and forum evidence includes "Apple Chose Aesthetics Over Access, Again" and Apple Community threads from low-vision users. — [Trevor Calabro](https://trevorcalabro.substack.com/p/apple-chose-aesthetics-over-access); [Apple Discussions](https://discussions.apple.com/thread/256234530) (search summary; anecdotal)
- NN/g, "Glassmorphism: Definition and Best Practices" (Megan Brown, 7 Jun 2024; before Liquid Glass):
  - a white rectangle at 30% opacity with 25px blur keeps backdrop edges "somewhat distinguishable"; at 100px blur the background blends together
  - "More background blur is better, especially with intricate backgrounds"
  - use simple or single-colour backgrounds when you control them
  - meet contrast across every background the component may sit on
  - if users can't adjust transparency settings, make the glass itself WCAG-compliant
  - use glass "sparingly"
  - Source: [NN/g](https://www.nngroup.com/articles/glassmorphism/)
- WCAG failure F83 (text over background images): first compare the text with the lightest or darkest part of the image. If that fails, check "the background behind each letter". This is the official way to test text over variable backgrounds. — [W3C F83](https://www.w3.org/WAI/WCAG22/Techniques/failures/F83)

### Inferences
- WCAG F83 plus Nielsen's point that automated tools can't judge transparency imply that a template cannot rely on axe-style checks for glass. It needs a worst-case-backdrop guarantee built into the tokens (see §4), or an opaque surface under text.
- The NN/g motion critique points to a rule for glass in Inceptor: any glass "morph" or "specular" animation belongs to the motion axis, must respect `prefers-reduced-motion`, and should not move or resize interactive targets.

### Gaps
- None of the WebAIM, TPGi, Deque or Adrian Roselli writing I found reviews Liquid Glass specifically. My search turned up nothing from them.
- The only measured contrast number I found is Infinum's unattributed 1.5:1. No source publishes measured ratios per element, with and without Tinted, Reduce Transparency or the iOS 27 slider.

---

## 3. Glassmorphism on the web: techniques, browser support, preference media queries, performance and fallbacks

### Takeaway
Blur-based glass (`backdrop-filter: blur() saturate()`) is Baseline 2024 and caniuse puts it at about 97% of global usage. Safari needed `-webkit-` until 18, and Tailwind v4 emits both forms. Refractive "liquid" glass built from SVG `feDisplacementMap` and applied with `backdrop-filter: url(#filter)` works only in Chromium, so it must be progressive enhancement. `prefers-reduced-transparency` exists only in Chromium (118+); Firefox has it behind a flag and Safari has none. `prefers-contrast` works everywhere modern. Backdrop blur over scrolling content is a measured GPU cost on mobile.

### Cited Findings
**Support data (primary: MDN browser-compat-data and caniuse JSON, pulled 4 Dec 2026)**
- `backdrop-filter`:
  - Chrome 76, Edge 79 (Edge 17–78 used `-webkit-`), Firefox 103 (before Firefox 123 it was off on systems with an unknown GPU vendor), Safari 18 unprefixed (Safari 9+ with `-webkit-`), iOS mirrors Safari
  - caniuse global full support: **97.25%**
  - Sources: [MDN BCD backdrop-filter](https://github.com/mdn/browser-compat-data/blob/main/css/properties/backdrop-filter.json); [caniuse: css-backdrop-filter](https://caniuse.com/css-backdrop-filter)
- MDN: "Baseline 2024 / Newly available… Since September 2024". Syntax includes `backdrop-filter: url("filters.svg#filter") blur(4px) saturate(150%)`. — [MDN backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter)
- **Backdrop-root gotcha** (MDN):
  - the filter applies only "up to the nearest ancestor that is a backdrop root"
  - backdrop roots: `<html>`; any element with `filter`, `opacity` < 1, `mask`/`clip-path`, `backdrop-filter`, a non-normal `mix-blend-mode`, or `will-change` on any of those
  - "if a parent element has `opacity: 0.9`… any child's `backdrop-filter` will only blur the content between that parent and the child… a common source of confusion"
  - Source: [MDN backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter)
- `prefers-reduced-transparency`: experimental. Chrome/Edge 118+. Firefox 113+ behind the `layout.css.prefers-reduced-transparency.enabled` flag. **Safari and iOS Safari: not supported.** — [MDN BCD media.json](https://github.com/mdn/browser-compat-data/blob/main/css/at-rules/media.json)
- `prefers-contrast`: Chrome 96, Firefox 101, Safari 14.1. `forced-colors`: Chrome/Edge 89, Firefox 89. Safari reports `forced-colors: none` always ("Apple platforms have no forced colors mode"). `prefers-reduced-motion`: Chrome 74, Firefox 63, Safari 10.1. — [MDN BCD media.json](https://github.com/mdn/browser-compat-data/blob/main/css/at-rules/media.json)
- Tailwind v4.3.5 (installed in this repo):
  - `--blur-xs` 4px, `--blur-sm` 8px, `--blur-md` 12px, `--blur-lg` 16px, `--blur-xl` 24px, `--blur-2xl` 40px, `--blur-3xl` 64px
  - `backdrop-blur-*` emits both `-webkit-backdrop-filter` and `backdrop-filter`
  - built-in variants include `contrast-more`, `contrast-less`, `forced-colors`, `motion-reduce` and `inverted-colors`, but no reduced-transparency variant
  - Source: repo files `node_modules/tailwindcss/theme.css` and `dist/lib.js` (inspected locally)

**Refractive "liquid glass" on the web**
- kube.io (4 Sep 2025, unsigned):
  - models refraction with Snell's law (n = 1 for air, 1.5 for glass) on a convex bezel height-map
  - stores X/Y displacement in the R/G channels with 128 as neutral, so 8-bit channels limit displacement to "-128 to 127 pixels in each direction"
  - feeds that map through `<feImage>` into `<feDisplacementMap>`, adds a specular rim light, and blends with `<feBlend>`
  - applies it as `backdrop-filter: url(#liquidGlassFilterId)`
  - "Only Chrome currently supports using SVG filters as `backdrop-filter`" (outside the CSS spec); the demos give Safari and Firefox a plain `filter` version
  - any change of shape or size forces "a full displacement map rebuild"
  - the author calls it "strictly experimental"
  - Source: [kube.io](https://kube.io/blog/liquid-glass-css-svg/)
- Corroboration (search summary):
  - several write-ups confirm `backdrop-filter: url(#svg)` is Chromium-only and that Safari ignores it
  - common fallback: `@supports not (backdrop-filter: url(#glass-distortion))` switches to a heavier plain blur
  - Chromium quirk: if CSS references the filter before the SVG node is in the DOM, the surface "flashes transparent on load"
  - Sources: [LogRocket](https://blog.logrocket.com/how-create-liquid-glass-effects-css-and-svg/); [ekino/Medium](https://medium.com/ekino-france/liquid-glass-in-css-and-svg-839985fcb88d); [WebKit bug 313914](https://bugs.webkit.org/show_bug.cgi?id=313914); [DEV: Liquid Glass on the web, 6 ways](https://dev.to/devyatov/liquid-glass-on-the-web-6-ways-to-build-it-with-css-and-svg-3m07)
- Frontend Masters notes the full effect goes beyond blur ("refracted light… edges with highlights, different degrees of frosted effects") and that the look "has been rightfully criticized for text contrast accessibility". — [Frontend Masters blog](https://frontendmasters.com/blog/?p=6644) (search summary; the page now redirects to master.dev)

**Performance**
- A Mozilla profiler on Twitter's mobile site measured ~24 ms average GPU time per frame with the backdrop filter on versus ~2 ms with it off, during gentle scrolling. A Pixel 7 (Mali G710) report blames the intermediate render targets the blur needs. — [Bugzilla 1809738](https://bugzilla.mozilla.org/show_bug.cgi?id=1809738) (search summary of the bug)
- Turning off the backdrop filter on m.youtube.com removed scroll lag. Firefox on Android lagged on apple.com with backdrop-filter. — [Bugzilla 1732817](https://bugzilla.mozilla.org/show_bug.cgi?id=1732817) (search summary)
- Without GPU acceleration (for example some remote-desktop sessions), backdrop blur makes Firefox "very laggy". — [Bugzilla 1988728](https://bugzilla.mozilla.org/show_bug.cgi?id=1988728); [Red Hat bug 2395768](https://bugzilla.redhat.com/show_bug.cgi?id=2395768) (search summary)
- "Mobile handles 3–5 simultaneous blurs" is an unsourced blog rule of thumb, not a benchmark. — [OpenReplay](https://blog.openreplay.com/creating-blurred-backgrounds-css-backdrop-filter/) (search summary)
- Platform vendors confirm the cost:
  - Microsoft: "Rendering acrylic surfaces is GPU-intensive, which can increase device power consumption and shorten battery life", and acrylic switches off in Battery Saver. — [Microsoft Learn: Acrylic](https://learn.microsoft.com/en-us/windows/apps/design/style/acrylic) (updated 2 Dec 2026)
  - Apple asks developers to combine custom glass in a `GlassEffectContainer` "to improve rendering performance". — [Apple: Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass)
  - Federighi said Apple silicon supplies the compute Liquid Glass needs. — [Wikipedia](https://en.wikipedia.org/wiki/Liquid_Glass), citing a WSJ interview
- Android 16 with Material 3 Expressive (2025) added background blur behind Quick Settings and the notification shade. Google later added a setting to turn blur off, reported as helping accessibility and slightly improving battery life. — [Android Authority](https://www.androidauthority.com/android-getting-option-disable-background-blur-3590124); [9to5Google](https://9to5google.com/2025/05/13/android-16-material-3-expressive-redesign/) (search summary)

### Inferences
**Recommended CSS for Inceptor (synthesis, not copied from any source)**

The approach: start opaque, layer glass on only when supported, and drop back to solid on any user preference signal. Tokens come from the design DNA.

```css
/* Tailwind v4: no built-in variant, so declare one */
@custom-variant reduced-transparency (@media (prefers-reduced-transparency: reduce));

:root {
  --glass-tint: var(--surface-1);        /* neutral from DNA, NOT the accent */
  --glass-alpha: 72%;                    /* must be >= computed floor (see §4) */
  --glass-blur: 16px;                    /* 12–24px; NN/g: more blur for busy backdrops */
  --glass-saturate: 140%;
  --glass-solid: var(--surface-1);       /* opaque fallback, itself >= 4.5:1 with text */
  --glass-edge: color-mix(in oklab, var(--fg) 12%, transparent);
}
.glass {                                   /* baseline = solid, works everywhere */
  background: var(--glass-solid);
  border: 1px solid var(--glass-edge);
}
@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass {
    background: color-mix(in oklab, var(--glass-tint) var(--glass-alpha), transparent);
    -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
    backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
    box-shadow: inset 0 1px 0 color-mix(in oklab, white 30%, transparent); /* top highlight */
  }
}
/* user signals -> solid. Safari lacks reduced-transparency, so contrast-more doubles as the signal there */
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  .glass { background: var(--glass-solid); -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: none; }
}
:root[data-glass="off"] .glass { background: var(--glass-solid); -webkit-backdrop-filter: none; backdrop-filter: none; }
@media (forced-colors: active) { .glass { background: Canvas; color: CanvasText; border-color: CanvasText; backdrop-filter: none; } }
```

How to use it:
- **In-app toggle.** Because Safari, where most Apple users would expect Reduce Transparency to work, does not expose `prefers-reduced-transparency`, a template that offers glass should ship a persisted "reduce transparency" toggle (Nano Store plus `data-glass="off"` on `<html>`, set before paint to avoid a flash), in the same way Apple, Microsoft and Android all ship user toggles.
- **Refraction is opt-in.** Keep SVG refraction as a Chromium-only enhancement behind `@supports (backdrop-filter: url(#x))`, and inject the SVG `<filter>` in server-rendered HTML (not from an island) to avoid the reported flash. Do not make it a default.
- **Performance rules,** drawn from the bug data plus the Apple and Microsoft guidance:
  - at most one or two glass surfaces at once
  - no glass on elements in long virtualised lists
  - never animate `blur()` radius
  - keep blur ≤ 24px on small viewports
  - avoid `opacity` or `filter` on glass ancestors (backdrop root)
  - test scroll on a mid-range Android device
- Specular or gyroscope-style effects are pure motion. Apple appears to have dropped the gyroscope shimmer in iOS 27, which argues against reproducing it.

### Gaps
- No controlled cross-browser benchmark of `backdrop-filter` cost against blur radius or element area. The GPU numbers come from single bug reports, seen only through search summaries.
- I could not confirm from a primary WebKit source that Safari's `prefers-contrast: more` follows Apple's Increase Contrast setting. That is the usual assumption, but it is unverified here.
- I could not confirm whether Chrome's `prefers-reduced-transparency` reads the Windows "Transparency effects" and macOS "Reduce transparency" settings on each OS.

---

## 4. Guaranteeing text contrast on a translucent surface over unknown content

### Takeaway
Fluent's materials meet contrast by being mostly opaque: Acrylic's luminosity layer sits at 85–96% opacity, and every material falls back to a solid colour. Fluent also bans accent-coloured text and links on acrylic. Apple relies on regular (frosted) glass for text and a 35% scrim for clear glass over media, but that scrim alone does not give 4.5:1 over white. Because blur and saturate keep backdrop luminance between black and white, a tint opacity floor can be computed that guarantees 4.5:1 over any backdrop: about 47–51% for near-black text on light glass and 54–59% for white text on dark glass. Muted secondary text needs 67% or more, and mid-grey text cannot reach 4.5:1 on glass at all.

### Cited Findings
**Microsoft Acrylic (primary; Microsoft Learn page dated 2 Dec 2026)**
- Recipe: "background, blur, exclusion blend, color/tint overlay, noise". The exclusion blend layer is there "to ensure contrast and legibility of UI placed on an acrylic background." — [Microsoft Learn: Acrylic](https://learn.microsoft.com/en-us/windows/apps/design/style/acrylic)
- Usage:
  - use background acrylic for "transient UI elements" (context menus, flyouts, non-modal popups, light-dismiss panes)
  - use in-app acrylic for supporting UI that overlaps content
  - for vertical panes that section content, "we recommend you use an opaque background instead of acrylic"
  - Don'ts: don't put acrylic "on large background surfaces"; don't place multiple acrylic panes next to each other ("visible seam"); "Avoid layering multiple acrylic surfaces"
  - Source: [Microsoft Learn: Acrylic](https://learn.microsoft.com/en-us/windows/apps/design/style/acrylic)
- Legibility:
  - "We've optimized the acrylic resources such that text meets contrast ratios on top of acrylic."
  - "We don't recommend placing accent-colored text on your acrylic surfaces because these combinations are likely to not pass minimum contrast ratio requirements at the default 14px font size."
  - "Try to avoid placing hyperlinks over acrylic elements."
  - Customising tint or opacity means you must "keep the impact on legibility in mind."
  - Source: [Microsoft Learn: Acrylic](https://learn.microsoft.com/en-us/windows/apps/design/style/acrylic)
- Fallbacks:
  - acrylic shows as a solid colour when the user turns off Transparency effects, in Battery Saver, and on low-end hardware
  - High Contrast mode shows the user's chosen colour instead
  - background acrylic also goes solid when the window deactivates and on Xbox or tablet mode
  - Source: [Microsoft Learn: Acrylic](https://learn.microsoft.com/en-us/windows/apps/design/style/acrylic)
- Default WinUI acrylic brush values (primary source code):

  | Brush | Theme | TintColor | TintOpacity | TintLuminosityOpacity | FallbackColor |
  |---|---|---|---|---|---|
  | `AcrylicBackgroundFillColorDefaultBrush` | Light | `#FCFCFC` | 0.0 | **0.85** | `#F9F9F9` |
  | `AcrylicBackgroundFillColorDefaultBrush` | Dark | `#2C2C2C` | 0.15 | **0.96** | `#2C2C2C` |
  | Base brush | Light | `#F3F3F3` | 0 | 0.9 | `#EEEEEE` |
  | Base brush | Dark | `#202020` | 0.5 | 0.96 | `#1C1C1C` |

  Source: [microsoft-ui-xaml AcrylicBrush_themeresources.xaml](https://github.com/microsoft/microsoft-ui-xaml/blob/main/controls/dev/Materials/Acrylic/AcrylicBrush_themeresources.xaml)

**Microsoft Mica (primary; updated Jul 2026)**
- Mica is "an opaque, dynamic material" for the base layer of long-lived windows. It "only samples the desktop wallpaper once", which makes it cheap. Content sits on a "low-opacity solid color" layer (`LayerFillColorDefaultBrush`).
- It falls back to `SolidBackgroundFillColorBase` when transparency is off, in Battery Saver, on low-end hardware, when the window is inactive, and on Windows builds below 22000.
- "Don't apply backdrop material more than once in an application."
- Source: [Microsoft Learn: Mica](https://learn.microsoft.com/en-us/windows/apps/design/style/mica)

**Apple**
- Clear glass gets a 35% dark dimming layer over bright content. Regular glass is for text-heavy components. Thicker materials give better contrast. Avoid the lowest vibrancy level (quaternary) on thin materials. — [Apple HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)

**NN/g**
- Check contrast against every background the component may sit on. "More background blur is better" for intricate backdrops. — [NN/g: Glassmorphism](https://www.nngroup.com/articles/glassmorphism/)

**W3C F83**
- Pass if the text contrasts with the lightest or darkest relevant part of the background, otherwise check behind each letter. — [W3C F83](https://www.w3.org/WAI/WCAG22/Techniques/failures/F83)

### Inferences
**Computed: worst-case tint opacity floor**

Assumptions:
- WCAG 2.x relative luminance
- the tint is source-over composited in sRGB at opacity α
- blur and saturate outputs stay in gamut, so composite luminance always lies between "tint over black" and "tint over white"
- the floor is the smallest α for which the text clears the target ratio against both extremes

The script is in the session scratchpad and not in the repo.

| Text on tint | 3:1 | 4.5:1 | 7:1 |
|---|---|---|---|
| `#fff` on black tint | α ≥ 0.42 | α ≥ 0.54 | α ≥ 0.65 |
| `#fff` on `#0a0a0a` | 0.43 | 0.56 | 0.68 |
| `#fff` on `#18181b` (zinc-900) | 0.46 | 0.59 | 0.72 |
| `#0a0a0a` on white tint | 0.37 | 0.47 | 0.60 |
| `#18181b` on `#fafafa` | 0.40 | 0.51 | 0.65 |
| `#3f3f46` (zinc-700 muted) on white | 0.54 | 0.67 | 0.83 |
| `#71717a` (zinc-500 muted) on white | 0.80 | 0.97 | impossible |

What the table and related calculations show:
- **Apple's 35% black scrim** with white text over a pure-white backdrop gives only **2.44:1**, and about 3.84:1 over `#c8c8c8`. The 35% rule is for media controls (icons and large glyphs), not for body text.
- **The typical "slop" card** (`rgba(255,255,255,.1)` plus white text) gives **1.0:1** worst case and 3.33:1 even over mid-grey `#808080`.
- **Acrylic's defaults clear the bar easily.** Approximating light acrylic as `#fcfcfc` at 0.85 over black gives 12.0:1 with `#1a1a1a` text. Dark acrylic as `#2c2c2c` at 0.96 over white gives 12.4:1 with white text. Microsoft's "optimized so text meets contrast" therefore comes mostly from near-opaque luminosity.

Rules for Inceptor's DNA engine, derived from the above:
1. Glass is a value on the **depth** axis, applied only to chrome and overlays.
2. The engine computes `--glass-alpha` per seed as max(floor for the primary text, floor for secondary text) in both light and dark, and clamps it to at least 0.60 for a safety margin against compositing differences.
3. Text on glass is limited to the primary and secondary foreground tokens. Tertiary/muted (zinc-500-like), accent-coloured text and inline links are banned on glass (Microsoft's rule, and Apple's "avoid quaternary on thin").
4. The opaque fallback must itself pass 4.5:1 in light and dark.
5. "Clear" glass over imagery always gets a scrim, and its text must be large or bold (3:1 bar), or it carries no text at all (icon controls with their own contrast).
6. These floors hold for any backdrop, so no runtime measuring of the backdrop is needed. A later backdrop image cannot break the guarantee.

### Gaps
- Material Design 3: I found no official m3.material.io guidance on blur or translucency, and no stance on glassmorphism. M3's elevation model is tonal and shadow-based. The only evidence of blur in Google's system is press coverage of Android 16's blurred shade and the later toggle to disable it.
- No source publishes Liquid Glass's internal tint or luminosity values to compare with Acrylic's.
- The floors assume CSS compositing in gamma-encoded sRGB, the CSS default. They do not account for APCA, for which I did not compute thresholds.

---

## 5. When glass is a good idea and when it reads as an "AI slop" tell; which products it suits

### Takeaway
All three platform vendors confine glass to transient or navigational chrome and to surfaces over media, and steer it away from content, large backgrounds and sectioning panes. In 2025–2026 slop lists, "glassmorphism on every panel" is a stock tell of generated UI. Inceptor's own frontend-craft skill already lists "glassmorphism by default". Anthropic's current frontend-design skill (fetched Dec 2026) does not mention glass at all. Glass suits media, OS-like and immersive products. It harms data-dense, form-heavy and text-heavy products.

### Cited Findings
**Where vendors put glass (primary)**
- Apple: the controls and navigation layer, not content; sparing; clear only over photos and video. — [Apple HIG: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- Microsoft: acrylic for transient and light-dismiss surfaces and overlapping supporting UI; opaque for vertical panes that section content; never on "large background surfaces"; Mica, which is opaque, as the base of long-lived windows. — [Acrylic](https://learn.microsoft.com/en-us/windows/apps/design/style/acrylic); [Mica](https://learn.microsoft.com/en-us/windows/apps/design/style/mica)
- NN/g: use "sparingly to create an illusion of depth"; prefer an established system's material over building your own. — [NN/g: Glassmorphism](https://www.nngroup.com/articles/glassmorphism/)

**Glass as an AI or trend tell**
- Inceptor's own craft floor: "Purple-to-pink or purple-to-blue gradients; glassmorphism by default." — repo file `.claude/skills/frontend-craft/SKILL.md` line 56
- The Anthropic `frontend-design` SKILL.md, fetched raw on 4 Dec 2026, warns against generic looks such as:
  - the cream/serif/terracotta palette
  - a near-black base with one acid accent
  - the SaaS card kit with gradient washes
  - all-caps eyebrows
  - fade-and-slide-up entrances on every section
  - hover transitions on every card

  It does **not** mention glass, glassmorphism or blur (checked with grep). — [anthropics/skills frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- "Anti AI slop ban list" (ux-skill wiki, edited 11 Nov 2026):
  - lists "Glassmorphism overload"
  - Don't: `backdrop-filter: blur(20px); background: rgba(255,255,255,0.1)` on every panel
  - Do: "One glass element per page maximum. Used where translucency serves meaning."
  - Source: [GitHub wiki](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list)
- Other 2026 slop lists group glassmorphism with purple gradients, Inter, emoji icons, 3D blobs and hero-plus-three-cards. They describe it as "trendy in 2021-2022" that "became an AI crutch", and explain the clustering as models defaulting to the statistical centre of their training data. — [Built In](https://builtin.com/articles/ai-design-slop-era); [Venngage](https://venngage.com/blog/ai-slop-in-design/); [superdesign.dev](https://superdesign.dev/blog/why-ai-design-looks-generic); [JavaScript in Plain English](https://javascript.plainenglish.io/the-ai-frontend-look-is-the-new-bootstrap-2012-why-every-vibe-coded-ui-looks-identical-82ae056918dd) (search summaries; opinion pieces, not studies)
- Earlier Inceptor research (in repo) already scoped a "D16 Glass / Translucent" direction:
  - avoid for text-heavy pages, forms and low-end devices
  - glass must have an opaque fallback
  - glass must not be combined with grain
  - "Glass panels everywhere" is listed as an over-used tell
  - Sources: repo files `docs/design/research/ux-ui-diversity/notes/style_taxonomy.md` and `tokens_theming.md`
- Historical lineage: Windows Vista and Aero comparisons trended at launch, and TechRadar linked Liquid Glass to Frutiger Aero, so glass is a recurring trend cycle. — [Wikipedia: Liquid Glass](https://en.wikipedia.org/wiki/Liquid_Glass) (citing Hindustan Times and TechRadar, Jun 2025)

### Inferences
**Product fit**

| Fit | Products | Why |
|---|---|---|
| Good | media and photo/video galleries (clear glass + scrim over imagery), immersive or brand-led marketing with controlled hero art, OS-like dashboards and "app shell" chrome (sticky header, bottom tab bar, command palette, popovers, toasts), maps and canvases | content stays visible under transient controls |
| Neutral | dev-tool and docs chrome | only the header, never the reading column |
| Harmful | data-dense dashboards and tables, forms and checkout, long-form reading, admin/CRUD, anything needing high density or on low-end and mobile-first audiences | NN/g, Microsoft and the performance data all point against it |

**Slop guard.** Glass reads as deliberate when:
1. it sits on the chrome or overlay layer only
2. there is something worth seeing behind it (imagery or brand art you control)
3. it is used for at most one or two surface types
4. it is neutral-tinted, not accent-tinted
5. it is paired with a typography and colour choice that is not the default stack

It reads as slop when every card is `bg-white/10 backdrop-blur` over a purple gradient blob.

**Recommendation for Inceptor:**
- Offer glass as an opt-in depth value, never a "surprise me" default.
- Gate it by product type (exclude data-dense, form-centric and text-heavy kinds) and by density (exclude "compact").
- Keep it mutually exclusive with grain/noise texture, as the earlier tokens research suggested. Fluent does put noise inside acrylic, so this is a taste rule, not an accessibility rule.
- The slop scanner should flag `backdrop-blur` on card or content components and any glass alpha below the computed floor.

### Gaps
- No empirical study measures whether users or reviewers perceive glassmorphism as "AI-generated". The evidence is practitioner opinion and lint/skill lists.
- I could not view the git history of Anthropic's frontend-design skill (GitHub API access is not enabled in this session), so I could not check whether an earlier version mentioned glass or "layered transparencies". Only the current text was verified.

---

## 6. Licensing and IP: can a template imitate Liquid Glass?

### Takeaway
I found no trademark or legal barrier to a generic translucent or refractive CSS material. Blur glass predates Liquid Glass by about two decades (Aero, Acrylic, 2020 glassmorphism). "Liquid Glass" does not appear on Apple's published US trademark list as of 4 Dec 2026, though that does not rule out pending filings. The safe path: build the effect from your own CSS and SVG, don't use the name "Liquid Glass" in product or token names, and don't ship Apple assets (SF Pro and other SF fonts, SF Symbols, UI kit artwork, app-icon templates).

### Cited Findings
- Apple's trademark list page (fetched 4 Dec 2026) contains "Liquid Retina®" and "Liquid Retina XDR®" but no entry for "Liquid Glass". — [Apple Trademark List](https://www.apple.com/legal/intellectual-property/trademark/appletmlist.html)
- A search for a "Liquid Glass" trademark application or Apple legal action against web imitations returned nothing. Many tutorials publicly recreate the look in CSS and SVG. — [Frontend Masters](https://frontendmasters.com/blog/?p=6644); [kube.io](https://kube.io/blog/liquid-glass-css-svg/); [LogRocket](https://blog.logrocket.com/how-create-liquid-glass-effects-css-and-svg/) (search summary for the legal search)
- Prior art for translucent and blurred UI: Microsoft's Acrylic recipe (blur, exclusion blend, tint, noise) is a documented Fluent material, and NN/g documented "glassmorphism" in June 2024, a year before Liquid Glass. — [Microsoft Learn: Acrylic](https://learn.microsoft.com/en-us/windows/apps/design/style/acrylic); [NN/g](https://www.nngroup.com/articles/glassmorphism/)
- Apple positions SF Pro as "the system font for Apple platforms". Its fonts and design-resources pages frame these assets as for designing "your apps on Apple platforms". — [Apple Fonts](https://developer.apple.com/fonts/); [SF Symbols](https://developer.apple.com/sf-symbols/)

### Inferences
- Safe to imitate: the visual idea (translucency, blur, saturation boost, edge highlight, refraction maths from public optics), the layering rule (glass only on chrome), and generic rounded or "concentric" shapes. These are techniques and ideas, not assets.
- Not safe:
  - bundling or self-hosting SF Pro or SF Symbols
  - copying Apple UI-kit artwork or icon templates
  - pixel-copying Apple app screens
  - naming the feature "Liquid Glass" in a way that suggests affiliation
- Suggested naming: generic token names such as `depth: glass`, `material-frost` or `material-clear`.
- This is not legal advice. Design patents on specific UI elements were not researched.

### Gaps
- I could not fetch the license text for Apple Design Resources, SF fonts or SF Symbols. The license URL I tried returned 404, and the downloads carry their own terms. My understanding that the SF fonts may only be used for mock-ups of apps on Apple platforms is unverified here.
- I did not search the USPTO or EUIPO for pending "Liquid Glass" filings, or for Apple design patents covering Liquid Glass UI elements.
