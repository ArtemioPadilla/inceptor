---
status: approved
date: 2026-12-05
scope: /gallery/
sketches: docs/design/sketches/gallery-composition/
---

# Component gallery composition

Visitors should be able to find a component, identify its maturity, and
open its working example and source. The pilot compares task structure
using the existing visual direction.

| Option                                                                   | Strength                                                                     | Cost                                                      |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------- | --------------------------------------------------------- |
| [A · Browse live demos](sketches/gallery-composition/demo-first.html)    | Useful for discovery by scrolling and trying controls immediately.           | A known component can be buried below unrelated examples. |
| [B · Search the catalog](sketches/gallery-composition/search-first.html) | Finds named components and groups without loading every demo into the index. | Trying an example requires opening its detail page.       |

B is the proposed direction. Build search and category filtering from the
gallery manifest. Include the component name, short description and
textual maturity status in each result. Detail links go to the existing
gallery pages, which retain their examples, variants and source.

Place search and the category filter before results in reading and keyboard
order. On narrow screens, stack the controls and keep results readable
without horizontal scrolling. Use existing semantic tokens in both themes.

The first test starts at the gallery, searches for **SliderField**, opens
**Form controls**, inspects the example, and goes back to the same search.
The URL preserves search and category. With zero matches, show a message and
a clear-filters action. Render the index and detail links as HTML so basic
browsing works with JavaScript disabled.

The browser preference informs the review. Approval of this specification
records the composition decision.
