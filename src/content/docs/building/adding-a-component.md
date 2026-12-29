---
title: Adding a component
description: 'Two paths: the shadcn CLI, or a hand-written Base UI wrapper.'
---

There are two paths.

## Path A — CLI

Use this first: the component is owned source, ready to adapt.

```bash
npx shadcn@latest add <name>
```

`components.json` sets `style: "base-vega"`, so the CLI brings Base UI code,
for interactive components too. After running it:

1. **Answer No when it asks to overwrite a file.** `dialog` also brings
   `button.tsx`; the one here carries changes of its own.
2. **Point `cn` at this repo.** The items import it from shadcn's `cn` package:
   change that to `from "@/lib/utils"`, then `npm uninstall cn`.
3. **Fit the design rules.** `npm run design:slop` rejects `transition-all`, and
   `animate-in` / `zoom-in-95` classes do nothing here (`tw-animate-css` is not
   installed): use the motion tokens, as `dialog.tsx` does.
4. **Check for Radix.** Some items wrap another library: `command` uses `cmdk`,
   which depends on Radix (use `CommandPalette` instead).

```bash
grep -r '@radix-ui' src/components/ui/ package.json
npm ls @radix-ui/react-dialog   # must be empty
```

## Path B — Hand-written with Base UI

Use this when the CLI item does not fit: it needs another library, or the API
has to match one already here.

**Why Base UI instead of Radix?** We chose `@base-ui/react` as our
primitive layer. Mixing Radix and Base UI in a single component is forbidden
([ADR 0002](/docs/decisions/0002-base-ui-over-radix/)).

### How to write a Base UI wrapper

1. Import the primitive from `@base-ui/react/<primitive>`.
2. Map Base UI sub-components to the shadcn API names consumers expect.
3. Apply `cn()` with the same Tailwind classes the shadcn registry uses.
4. Export named exports matching the shadcn API.

`src/components/ui/dialog.tsx` is the canonical example — it exports `Dialog`,
`DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogFooter`, `DialogTitle`,
`DialogDescription`, `DialogClose`, `DialogOverlay`, and `DialogPortal`.

Key Base UI differences vs Radix:

- Base UI uses a `render` prop instead of `asChild`:
  ```tsx
  <DialogTrigger render={<Button variant="outline" />}>Open</DialogTrigger>
  ```
- Base UI uses `data-[starting-style]` / `data-[ending-style]` for CSS-driven
  enter/exit animations instead of `data-[state=open|closed]`.

## After adding either path

1. **Check for Radix imports** — `grep -r '@radix-ui' src/components/ui/` must return nothing.
2. **Add a test** — `src/components/ui/<name>.test.ts` with at least an export assertion.
3. **Add to `/gallery`** — update `src/content/gallery.ts` so the component appears in the gallery.
4. **Add a composed demo to `/demos/`** when it combines multiple components.

Full guide → [`docs/COMPONENTS.md §2`](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/COMPONENTS.md#2-adding-a-shadcn-component)

## Install from Inceptor

In a lean Inceptor project, import `SliderField`, `CommandPalette`, and
`EmptyState` from `@/components/ui/`. Newly generated projects already include them.
For other components, use the command on the [gallery](/gallery/) or
[block](/blocks/) page from your project's root. The registry bundles the source
files, local imports, and npm dependencies.

To list every item and install by name, add the namespace to `components.json`:

```json
"registries": { "@inceptor": "https://artemiop.com/inceptor/r/{name}.json" }
```

Then `npx shadcn@4.24.1 list @inceptor`, or `add @inceptor/slider-field`.

### Prepare an external Astro project

Use Node 22.23.4 or newer with Astro, React, TypeScript, and Tailwind 4. Configure
`@/*` to resolve to `./src/*` in `tsconfig.json`. Then, from the project root:

```bash
mkdir -p src/styles
curl -fL https://artemiop.com/inceptor/r/inceptor-theme.css -o src/styles/inceptor.css
curl -fL https://artemiop.com/inceptor/r/components.json -o components.json
npm install tailwindcss-motion
npx shadcn@4.24.1 add https://artemiop.com/inceptor/r/slider-field.json
npm run build
```

For a project that already has `components.json`, merge the Inceptor aliases
and keep your stylesheet path. Import `@/styles/inceptor.css` in your Astro
layout before your own styles, or supply the equivalent semantic tokens.
The registry items leave your stylesheet and theme configuration in place.
Review existing-file prompts and omit `--overwrite`.

To use the slider, import it into a React component, give it a label and
controlled state, then mount that component with an Astro client directive:

```tsx
import { useState } from 'react';
import { SliderField } from '@/components/ui/slider-field';

export default function BudgetField() {
  const [value, setValue] = useState(300);
  return (
    <SliderField
      label="Budget"
      unit="USD"
      min={0}
      max={1000}
      step={10}
      value={value}
      onValueChange={setValue}
    />
  );
}
```

Save the example to `src/components/BudgetField.tsx`, import it into an Astro
page and render `<BudgetField client:load />`. The field accepts arrow
keys and exact numeric entry. The [navigation demo](/gallery/navigation/)
has the live CommandPalette with its keyboard interaction.

For a page block, install it using its page's command, then use the
**Code** tab. For the App Layout block, import
`BlockAppLayoutIconCollapse` from `@/components/islands/BlockAppLayoutVariants`
and render it with `client:load` inside a container with a defined height.

### PWA and feedback

The [PWA entry](/gallery/pwa/) installs the two prompt controls and their
shared stores. In an external app, configure
[@vite-pwa/astro](https://vite-pwa-org.netlify.app/frameworks/astro), then feed
its registration callbacks into the installed store with `initPwaRegister()`
from `@/lib/pwa-register`. Import it in an Astro layout module script and call
it once. Render `<InstallButton client:load />` and `<UpdateToast client:load />`
from `@/components/islands/`. The install store listens for
`beforeinstallprompt` when the module loads.
Use the PWA demo's simulation to exercise both controls before testing a real
browser install.

For feedback, follow the [error-reporting workflow](/docs/ethics-ux/quality-bar/)
and install `npx shadcn@4.24.1 add https://artemiop.com/inceptor/r/feedback-fab.json`. Use the [FeedbackFAB source](https://github.com/ArtemioPadilla/inceptor/blob/main/src/components/common/FeedbackFAB.astro)
with your repository configured. Confirm the issue form opens with the intended
repository and redacted diagnostics before enabling reporting in production.
