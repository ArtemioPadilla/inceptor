---
status: approved
date: 2026-12-05
scope: /looks/
sketches: docs/design/sketches/design-showcase/
---

# Compare design directions on Looks

Visitors should be able to see what each Inceptor direction changes on a
realistic interface, compare the result, and know how to generate it.

The [Glass and Expressive sketch](sketches/design-showcase/comparison.html)
sets the visual baseline for a common specimen. Put the comparison above
the existing landing previews, default to Glass and Expressive, and make all
directions available through the same two selectors. Each example uses its
generated tokens with seed `inceptor-looks`, shows the generator command,
and provides standalone HTML for sharing and inspection.

- **Glass.** Place a translucent toolbar over a visible backdrop with a
  solid toolbar control. Keep content on a solid surface. Preserve solid
  fallbacks for reduced transparency, increased contrast, and forced colours.
- **Expressive.** Show the Material 3 Expressive principles used by
  Inceptor's direction through tonal surfaces, a clear primary action, and
  an original type and shape system. Honour reduced motion.

At 527 px and 320 px the examples stack. At desktop width they can be compared
side by side. Verify both themes, keyboard focus, the contrast fallbacks, and
the existing Looks JavaScript budget. Keep the comparison usable as HTML
before JavaScript loads.

This round covers making both directions discoverable. The public site's
global appearance is outside the scope of this design.
