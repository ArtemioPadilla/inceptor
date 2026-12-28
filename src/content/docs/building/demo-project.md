---
title: Build the budget demo
description: Generate a project or start with Astro, install Inceptor components, and verify a working screen.
---

The [budget workspace](/demos/budget/) uses a controlled SliderField, a command to reset it, and the app layout's collapsible sidebar. Try the individual [slider](/gallery/form-controls/#slider-field), [command palette](/gallery/navigation/#command-palette) and [sidebar](/blocks/app-layout/#icon-collapse-heading) first.

## Start with Inceptor lean

Use Node 22.23.4 or newer. Install the template dependencies so the generator can use the font files to calculate fallback metrics.

```bash
git clone https://github.com/ArtemioPadilla/inceptor.git
cd inceptor
npm ci
node scripts/init.mjs --name 'Budget Demo' --out ../budget-demo --look product --direction expressive --seed inceptor-looks
cd ../budget-demo
npm install
```

The project includes SliderField, CommandPalette and its generated theme in `src/styles/global.css`. The selected direction is recorded in `design/dna.json`, `design/tokens.json` and `DESIGN.md`. Compare the same seed in the [Expressive standalone preview](/looks/expressive/light.html).

## Start with Astro and React

For a separate Astro project, create the following directory and install the Astro 7, React 19 and Tailwind 4 packages:

```bash
mkdir budget-astro
cd budget-astro
npm init -y
npm pkg set type=module 'scripts.dev=astro dev' 'scripts.build=astro build' 'scripts.check=astro check'
npm install astro@7 @astrojs/react@7 react@19 react-dom@19 tailwindcss@4 @tailwindcss/vite@4 tailwindcss-motion
npm install -D typescript @astrojs/check @types/react@19 @types/react-dom@19 @types/node@22
mkdir -p src/components src/pages src/styles
curl -fL https://artemiop.com/inceptor/r/components.json -o components.json
curl -fL https://artemiop.com/inceptor/r/inceptor-theme.css -o src/styles/inceptor.css
```

Create `astro.config.mjs`:

```js
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
```

Create `tsconfig.json`:

```json
{
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": {
    "paths": { "@/*": ["./src/*"] },
    "jsx": "react-jsx",
    "jsxImportSource": "react",
    "skipLibCheck": true
  }
}
```

Install the two controls from the public registry:

```bash
npx shadcn@4.24.1 add https://artemiop.com/inceptor/r/slider-field.json https://artemiop.com/inceptor/r/command-palette.json
```

## Build the screen

In either project, install the app layout. When the CLI offers to replace shared files in an existing project, keep your current files and review the changes before proceeding.

```bash
npx shadcn@4.24.1 add https://artemiop.com/inceptor/r/app-layout-block.json
```

Create `src/components/BudgetDemo.tsx`:

```tsx
import { useState } from 'react';
import AppLayoutIsland from '@/components/islands/AppLayoutIsland';
import { Button } from '@/components/ui/button';
import { CommandPalette } from '@/components/ui/command-palette';
import { SliderField } from '@/components/ui/slider-field';

export default function BudgetDemo() {
  const [budget, setBudget] = useState(300);
  const [commandsOpen, setCommandsOpen] = useState(false);
  return (
    <AppLayoutIsland
      navItems={[{ id: 'budget', label: 'Budget', active: true }]}
      sidebarVariant="icon-collapse"
    >
      <section className="max-w-md space-y-4 p-4" aria-labelledby="budget-title">
        <h2 id="budget-title" className="text-xl font-semibold">
          Monthly budget
        </h2>
        <SliderField
          label="Budget"
          unit="USD"
          min={0}
          max={1000}
          step={10}
          value={budget}
          onValueChange={setBudget}
        />
        <output className="block text-sm">Budget selected: {budget} USD</output>
        <Button variant="outline" onClick={() => setCommandsOpen(true)}>
          Open budget commands
        </Button>
        <CommandPalette
          open={commandsOpen}
          onOpenChange={setCommandsOpen}
          shortcut={false}
          items={[{ label: 'Reset budget', onSelect: () => setBudget(300) }]}
        />
      </section>
    </AppLayoutIsland>
  );
}
```

Create `src/pages/budget.astro`. In a lean project import `@/styles/global.css` in place of `@/styles/inceptor.css`:

```astro
---
import '@/styles/inceptor.css';
import BudgetDemo from '@/components/BudgetDemo';
---

<html lang="en">
  <head
    ><meta charset="utf-8" /><meta
      name="viewport"
      content="width=device-width, initial-scale=1"
    /><title>Monthly budget</title></head
  >
  <body>
    <h1 class="sr-only">Budget workspace</h1>
    <div class="h-dvh"><BudgetDemo client:load /></div>
  </body>
</html>
```

Run `npm run dev` and open `/budget/`. Set `420` using the exact-value field or the slider. Open **Open budget commands**, select **Reset budget**, and verify the output returns to `300 USD`. Collapse the sidebar and repeat with the keyboard. Run `npm run build` to verify the production artifact.

## Review with the Design Companion

In the lean project, download the two standalone sketches using the same screen and seed:

```bash
mkdir -p docs/design/sketches/budget
curl -fL https://artemiop.com/inceptor/looks/glass/light.html -o docs/design/sketches/budget/glass.html
curl -fL https://artemiop.com/inceptor/looks/expressive/light.html -o docs/design/sketches/budget/expressive.html
```

Save `docs/design/sketches/budget/screen.json`:

```json
{
  "id": "budget-design",
  "question": "Which design should the budget workspace use?",
  "options": [
    { "id": "glass", "title": "Glass", "file": "glass.html" },
    { "id": "expressive", "title": "Expressive", "file": "expressive.html" }
  ]
}
```

Run `npm run design:companion -- start`. In a second terminal, run `npm run design:companion -- publish --session ID --screen docs/design/sketches/budget/screen.json` using the printed session ID. Open the private comparison, choose a direction, and record the reason in the design spec. See the [companion guide](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/design/companion.md) for reading selection events.

With the project running, install the Chromium browser for Playwright and run `npm run design:review -- --base http://localhost:4321 --pages /budget/`. Inspect desktop and mobile in both themes. The [design system guide](/docs/how-we-work/design-system/) describes the screenshots and token checks.

## Native apps

Use the same lean budget project to try the native shell. Follow the [desktop runbook](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/runbooks/tauri-desktop.md) or the [Android runbook](https://github.com/ArtemioPadilla/inceptor/blob/main/docs/runbooks/tauri-android.md) for toolchain setup and the build command. In the native app, open `/budget/`, change the budget and repeat the keyboard or Back navigation checks. Record the OS, device and build revision with the result. For the iPhone browser or an installed PWA, use the web demo.
