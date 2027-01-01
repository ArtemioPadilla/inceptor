# What we test, what we do not, and why

After a mistake, look here first. Either a check of this page should have caught it, or
nobody was looking and that was a decision.

How to write a test is another page: which cases, in `.claude/skills/test-design/SKILL.md`,
and with which tool, in `src/content/docs/building/testing.md`.

How much of it a change needs depends on what happens if it fails: `node scripts/risk-map.mjs`
gives its level, the least evidence and what else to touch.

## Which check catches what, on every pull request

`npm run check` runs most of them on your machine. When: on every pull request that is not a
draft. One that only changes the roadmap or old plans skips them.

| Check                   | Catches                                                                                            | Does not see                                                     |
| ----------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `npm run type-check`    | data with the wrong shape, a property that does not exist                                          | what arrives from outside while it runs                          |
| `npm run check:astro`   | the same, in `.astro` files                                                                        | the page that results                                            |
| `npm test`              | behaviour: what somebody does and what they get, in a simulated browser; and the rules of the repo | size, position, colour on screen, real focus and real scroll     |
| `npm run lint`          | hooks used wrongly, code that nobody uses, some HTML that a screen reader cannot use               | `.astro` files; and part of it only warns                        |
| `npm run check:pragmas` | type errors that somebody silenced without saying why                                              | the reason being a bad one                                       |
| `npm run check:secrets` | a key in a file; it runs before each commit too                                                    | a password that looks like a word                                |
| `npm run build`         | a page that cannot be built                                                                        | a page that is built empty                                       |
| `npm run check:budgets` | a page that loads more JavaScript than its limit                                                   | how slow it feels                                                |
| `npm run check:links`   | a link that goes nowhere, in the docs, the gallery, the demos and the blocks                       | the home page, the Spanish pages, the blog; links to other sites |
| `npm run check:classes` | a class name in `src/` that produces no CSS                                                        | a class that is there and looks wrong                            |
| `mcp-server/test/`      | the same as `npm test`, for `server-node/`, `server-flask/` and `mcp-server/`                      | the real services they send messages to                          |
| `generated-smoke.yml`   | a generated project that does not install or does not pass its own checks, when the code changes   | a project generated months ago                                   |

`ci.yml` also reads the workflows with actionlint. `deploy.yml` publishes only what passed
`ci.yml` on main, unless somebody runs it by hand, then asks the published site for a few
routes and for the commit (`scripts/check-published.mjs`), and `ci-alert.yml` opens an issue
while main is red.

## Which check catches what, once a week or by hand

A pull request does not wait for these, so what only they see can be published. Before
merging a change that people see, somebody runs the first one on its branch.

| Check                             | Catches                                                                                                                                                  | Does not see                                | When                              |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | --------------------------------- |
| `visual.yml`                      | two pages that look different, a page that scrolls sideways on a phone, and the main pages with the keyboard and a screen reader that a program imitates | a design that was already bad; real devices | Mondays, and by hand              |
| `visual.yml` with `cross_browser` | glass, the heroes and the demo flows in Firefox, WebKit and an emulated iPhone                                                                           | Safari itself                               | by hand                           |
| `npm run a11y`                    | the part of `visual.yml` about accessibility, on your machine                                                                                            | a name that exists and says nothing         | by hand                           |
| `npm run lighthouse`              | a page that got slow                                                                                                                                     | slow phones and slow networks               | by hand                           |
| `npm run design:review`           | small targets, a page that scrolls sideways, broken images and errors in the console, at three widths                                                    | whether anybody likes it                    | by hand, after a change to a page |
| `tauri-desktop.yml`               | a desktop app that does not build                                                                                                                        | the app once it is open                     | by hand                           |
| `tauri-android.yml`               | an Android app that does not build                                                                                                                       | the app once it is open                     | by hand, and with each version    |
| `cloudflare.yml`                  | a copy on Cloudflare that does not answer, or that names the old address                                                                                 | what only GitHub Pages does                 | when CI passes on main            |

`cd.yml` is an example for other hosts. It checks nothing.

## What is for a person

| What                                                                 | Who                                  | When                                         |
| -------------------------------------------------------------------- | ------------------------------------ | -------------------------------------------- |
| `.claude/checklists/before-merge.md`, seven things no script can see | whoever merges                       | before merging something people see or touch |
| `docs/runbooks/try-it.md`, without a script and watching somebody    | whoever publishes, and 3 to 5 people | before a release that matters                |
| `docs/runbooks/device-checklist.md`, on a real phone or Mac          | whoever has the device               | before closing an issue that asks for one    |
| Saying that a design is approved                                     | whoever asked for it                 | before a page is built                       |

## What nobody tests, and why

These are risks we accept. If one of them bites, it was not a surprise.

| What                                                                | Why                                                                                    | What would change it                                     |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Real phones, Safari on a Mac, the installed apps (#388, #389, #411) | nobody has them connected to anything that runs by itself                              | somebody with the device and ten minutes                 |
| A real browser on every pull request                                | it is the most expensive check there is, and minutes cost money                        | two mistakes in one phase that only it would have caught |
| The services we send messages to                                    | tests use invented ones, so a change on their side reaches us when something fails     | a service that people pay to use through us              |
| Real screen readers                                                 | the most we have is a program that imitates one, and it does not read like any of them | somebody who uses one every day                          |
| The flash of the wrong theme on a slow connection                   | it needs a slow network and a camera on the first frames                               | somebody sees it                                         |
| Whether an agent does what its instructions say                     | tests see that the instruction is written; the same agent can answer differently twice | nothing: try it with invented cases when it changes      |
| Whether a text reads well, in English or Spanish                    | at most a test sees that it is there                                                   | nothing: a person reads it                               |
| Many people at once                                                 | nobody has used it like that yet                                                       | a page or a server with real use                         |
| How much of the code the tests run                                  | the number says which lines ran, not whether a test would notice a mistake in them     | nothing                                                  |

## Test data

- It is invented. Names like Ada, addresses at `example.com`, phone and card numbers that are
  nobody's. Never a copy of real data, not even "without the names".
- Each test makes what it needs and starts clean: a new folder, an empty storage, a server
  that answers what the test says. It does not depend on the test before it.
- It deletes only the folder that it made, never the one above. If making it fails, there is
  nothing to delete.

## Two rules

1. **A test that sometimes fails is fixed or removed in 14 days.** While it waits it is
   turned off with its issue and the date, `// flaky #123 since 2027-01-15`, on that
   line or next to it. Running it again until it passes is not a fix. `visual.yml` tries
   each test up to three times: one that needed the second is one of these.
2. **No new test that only reads the code.** It proves that something is written, not that it
   works. The ones we had are in `src/tests/source-only-tests.json`, and that list only gets
   shorter. If yours runs the text in another way, say how: `// runs the code: …`.

## When a mistake gets through

Find its row and write the answer in the pull request that fixes it, on the line
`Should have caught it:` (`node scripts/fix-lines.mjs` asks for it and the two that go with it):

- **A check should have seen it**: say why it did not, and correct the check there too.
- **No row covers it**: add a check, or add it to "What nobody tests" with the reason.
- **It was in "What nobody tests"**: the risk was accepted. Say whether it still is.
