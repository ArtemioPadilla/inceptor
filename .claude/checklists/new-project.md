# Start a new project

**When:** once, between `npm install` and the first feature.

**How:** read, then do. One step at a time, in this order. `npm run doctor` says which
are done, so there is nothing to tick here.

**Who:** the person who owns the repository. An agent can do 2, 4, 6 and 7 with you;
1, 3, 5 and 8 are your account, your decision or your eyes.

1. **Put a limit on CI minutes.** In GitHub: Billing, Budgets and alerts, Actions,
   with "stop usage". `docs/runbooks/ci-cost.md` says how much is reasonable.
   _From [#334](https://github.com/ArtemioPadilla/inceptor/issues/334) (2026-11): agents used more than twice the month's minutes in five days._
2. **Give it its own name and address.** Doctor lists each `TODO(agent)` and each value
   of the template that is left, with its file and line.
   _From [#185](https://github.com/ArtemioPadilla/inceptor/issues/185) (2026-06): a published site sent search engines to `localhost`._
3. **Choose a licence.** `init` asks for it, or takes `--license`. To choose later, add
   `LICENSE` and write the same identifier in `package.json` and `src/lib/site-meta.ts`, which
   is what `/llms.txt` tells the world. Keep the notices of the code you copied:
   `docs/licences.md` says which. A copy made with "Use this template" moves the template's
   `LICENSE` text to `THIRD-PARTY-NOTICES.md` before writing its own.
   _From [#470](https://github.com/ArtemioPadilla/inceptor/issues/470) (2026-12): writing this list showed that new projects said MIT there and had no licence file._
4. **Create the labels.** Doctor prints the commands for the ones that are missing.
   _From [#462](https://github.com/ArtemioPadilla/inceptor/issues/462) (2026-12): rules read labels that nobody had created, so they did nothing._
5. **Protect `main`.** One command, in `docs/governance/branch-protection.md`.
   _From [#463](https://github.com/ArtemioPadilla/inceptor/issues/463) (2026-12): a commit with its tests in red reached `main` and was published._
6. **Say what it is and who it is for.** `/product` asks you ten questions, each with an
   answer to correct, and writes `docs/PRODUCT.md`. What you do not answer stays open.
   _From [#471](https://github.com/ArtemioPadilla/inceptor/issues/471) (2026-12): new projects had a whole look and no page that said who they were for._
7. **Decide how it looks.** `/design`, before building any page. You choose and approve.
   _From [#336](https://github.com/ArtemioPadilla/inceptor/issues/336) (2026-11): projects looked like the template because nobody had decided._
8. **Publish it and open it.** Settings, Pages, Source: GitHub Actions. Then follow a few
   links at the published address: under a subfolder, some can be broken, and `ASTRO_BASE` in
   `.github/workflows/deploy.yml` has to be that folder.
   _From [#108](https://github.com/ArtemioPadilla/inceptor/issues/108) (2026-06): links that worked on the computer lost the folder once published._
