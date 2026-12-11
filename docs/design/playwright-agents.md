# Interactive checks with Playwright (CLI or MCP)

`npm run design:review` takes fixed screenshots and measures them. Some
questions need a person, or an agent, to use the page: does the menu open
from its trigger, does the form say what went wrong, can the flow be
finished by keyboard, what does the dialog look like half-way through its
exit. For those, drive the production preview with Playwright.

Neither tool is installed by this repo or added to `.mcp.json`: each is a
choice for the person running the session, and both run a real browser on
that machine.

## Which one

- **Playwright CLI** ([microsoft/playwright-cli](https://github.com/microsoft/playwright-cli),
  Apache-2.0): browser commands an agent runs in the shell. Page snapshots
  stay on disk until the agent reads them, so long sessions cost fewer
  tokens. Prefer it for coding agents such as Claude Code.
- **Playwright MCP** ([microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp),
  Apache-2.0): the same control as tools of an MCP server, reading the page
  through its accessibility tree. Use it where the agent has no shell, or
  when you want the snapshot in the conversation.

Install and command names change between releases: follow each project's
README rather than a copy here.

## A session, step by step

1. Build and serve what users get: `npm run build && npm run preview`
   (port 4321). Never review the dev server: it ships different code.
2. Run `npm run design:review` first. The interactive pass looks for what the
   fixed screenshots cannot show, not for what they already measured.
3. Point the browser at `http://localhost:4321/<page>/` and do the spec's
   primary task. At 390 px and at 1440 px; in light and in dark.
4. For each step, check against the playbook and cite the rule:
   - by keyboard only: focus is visible and in reading order (`A11Y-*`,
     `HEU-3`);
   - menus and popovers grow from their trigger and answer within a menu
     duration; a press answers at once (`MOTION-2`, `MOTION-7`);
   - reversing midway (open then close quickly) turns back smoothly
     (`MOTION-8`);
   - with reduced motion emulated, nothing is left hidden and fades remain
     (`MOTION-4`);
   - empty, error, loading and success states exist and say what to do next
     (`STAGE-3`, `FORM-*`, `PERF-*`).
5. Save screenshots to `design-review/` (gitignored), never to the
   repository root, and hand them to `momo` with the review folder.

## Rules

- Local only. Do not point either tool at a production site with real user
  data, and do not upload screenshots anywhere.
- No new CI job: CI minutes are a budget (`AGENTS.md`).
- A finding from an interactive session follows the same rules as momo's:
  cite a rule ID and a screenshot, and a finding no measurement supports is
  at most Medium unless a human confirms it.
