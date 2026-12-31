# Lessons log

A running log of non-obvious lessons learned while building Inceptor — the
kind of thing that should change how we work, not just a changelog.

When `centinela` rejects the same issue twice (the double-reject trigger), its
report proposes an entry and the orchestrator adds it here: the second
rejection means the first diagnosis was wrong, which is the signal worth
capturing.

A bug marked P0 or P1 that reached `main` adds one too, in the pull request
that fixes it.

**Format:** newest first. Each entry: date · one-line lesson · why it bit us ·
**Rule** · **Source** (the issue, PR or commit that shows it happened) ·
**Enforced by** (the test, lint or playbook rule that now catches it, or
"nobody yet").

**At most 12 entries.** To add one to a full log, turn an old lesson into a
check or a playbook rule and delete it: a rule that runs beats one that is
read. `src/tests/agents-contract.test.ts` checks the format and the limit.

---

## 2026-12-31 · A first visit tests nothing about a returning one

The service worker answered every address it had not stored with the home
page: all of them with a query. Each browser spec starts as a new visitor, so
all of them passed.

**Rule:** what a service worker serves is checked on a second visit, online and
offline.

**Source:** #566

**Enforced by:** `tests/visual/service-worker.spec.ts`, in `visual.yml`

---

## 2026-12-31 · A runbook nobody ran would have published the fault again

The rollback guide said to take the commit before the breaking merge. This
repo merges by rebase, so that commit is half of the same pull request: the
check after publishing would have passed and closed the alert.

**Rule:** a command a runbook gives is run once, against the real history,
before the runbook is merged.

**Source:** #565

**Enforced by:** nobody yet

---

## 2026-12-30 · A fake server that accepts anything tests nothing about the form

The newsletter form sent `{ email }`; both bundled backends also require
`website`, so nobody could subscribe. The form's tests passed: their server
answered 200 to any body.

**Rule:** the stand-in server of a form's test refuses what the real one
refuses, by validating the request with the server's own schema.

**Source:** #516

**Enforced by:** `NewsletterForm.test.tsx`, for that form; the others: nobody yet

---

## 2026-11-26 · Images rendered from SVG text depend on the machine's fonts

`scripts/generate-og.mjs` (and any script that rasterizes SVG `<text>` with
sharp/librsvg) uses the fonts installed where it runs. Re-branding Buró del
Pueblo, the share image came out in a fallback face until the brand font was
installed locally, and its family name in fontconfig was not the CSS one.

**Rule:** a generated image that contains text names the exact font it needs
in the script header, and the PR says which font it was rendered with. If the
image must be reproducible, convert the text to paths or bundle the font.

**Source:** a re-brand, recorded in #331

**Enforced by:** `npm run brand:kit` outlines the wordmark; share images: nobody yet

---

## 2026-11-26 · `overflow-wrap: anywhere` on `body` breaks words inside an inline highlight

With `overflow-wrap: anywhere` on `body` (set so long words cannot force
sideways scrolling), a highlighted inline `<span>` that starts mid-line broke
its first word across two lines ("pregúntal" / "e") instead of wrapping whole.

**Rule:** a highlight block around a phrase is `inline-block`, so the phrase
wraps as a unit; check any decorated inline text at desktop and at 320 px.

**Source:** a re-brand, recorded in #331

**Enforced by:** nobody yet; `design:review` at 320 px catches sideways scroll, not the break

---

## 2026-11-26 · Adding images can break the Lighthouse request budget, and it does not show locally

A hero built from three SVG layers took the landing from 12 to 13 requests.
`npm run check` and the Playwright suite were green; only Lighthouse CI failed,
after the push.

**Rule:** before adding an image, script or font file to a budgeted page,
count the requests it adds against the Lighthouse budget, and merge files that
can share one request.

**Source:** a re-brand, recorded in #331

**Enforced by:** `npm run lighthouse`, run by hand before the push

---

## 2026-11-26 · Product rules live in dist tests that only run at the end of `npm run check`

A redesign added links from the landing to pages a dist test forbids linking
yet. Type-check, unit tests and the build were green; the rule only surfaced
when `test:dist` ran against the built HTML.

**Rule:** before redesigning a page, grep the dist and e2e tests for its
selectors and links, and treat what they assert (headings, link targets,
accessible names) as requirements, not as tests to update afterwards.

**Source:** a re-brand, recorded in #331

**Enforced by:** dedalo's step "Find the requirements hiding in tests"

---

## 2026-06-01 · `astro check` is stricter than `astro build`

`astro build` tolerated island imports written with a `.tsx` extension; `astro
check` (which CI runs via `npm run check`) rejected them with `ts(5097)`. A
"build clean" claim that only ran build/tsc/test missed it.

**Rule:** validate with the full `npm run check` (which includes `check:astro`)
before claiming green — never just the sub-commands. Island imports in `.astro`
pages are extensionless.

**Source:** #100

**Enforced by:** `check:astro`, part of `npm run check` and of CI

---

<!-- Append new lessons above this line. -->
