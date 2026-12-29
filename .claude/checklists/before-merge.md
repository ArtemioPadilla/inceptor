# Before you merge something people see or touch

**When:** the pull request is ready and its checks are green, just before you press
Merge. Not for documentation, tests or tooling.

**How:** do, then confirm. Use the thing the way you normally would. Then read the
list and go back for what you skipped. About ten minutes.

**Who:** the person who merges. An agent can prepare the pull request, never confirm
this list: what a script can see is already checked, and this is the rest.

To try it before it is published: check out the branch, run
`npm run dev -- --host`, and open the address it prints. A phone on the same
network opens the one marked Network.

1. **Do the main task from start to end.** Up to the last screen, with your own words.
   _From [#484](https://github.com/ArtemioPadilla/inceptor/issues/484) (2026-12): the wizard lost what people typed in its last step._
2. **Do it twice, quickly.** Double click, Enter held down, back and forward.
   _From [#484](https://github.com/ArtemioPadilla/inceptor/issues/484) (2026-12): a quick double click skipped a step._
3. **Make it fail, and read what it says.** Cut the network, leave a field empty.
   _From [#464](https://github.com/ArtemioPadilla/inceptor/issues/464) (2026-12): the forms said "sent" when nothing had been sent._
4. **Watch where the focus lands.** When it opens, after each step, when it closes.
   _From [#484](https://github.com/ArtemioPadilla/inceptor/issues/484) (2026-12): just opening a page moved the focus into the wizard._
5. **Hold it on a phone.** With your thumb, and with the keyboard open.
   _From [#373](https://github.com/ArtemioPadilla/inceptor/issues/373) (2026-11): the header made every page scroll sideways on phones._
6. **Read what the pull request says under "Not verified".** Can you live with it?
   _From [#468](https://github.com/ArtemioPadilla/inceptor/issues/468) (2026-12): 69 of 74 issues were closed with no box ticked, and nobody asked._
7. **Know how to undo it.** Reverting is enough, unless it changes stored data.
   _From [#373](https://github.com/ArtemioPadilla/inceptor/issues/373) (2026-11): it took a search commit by commit to find what to undo._

Something you could not try goes in the pull request, under "Not verified".

Before a release that matters there is more: half an hour without a script, and then
somebody else at the keyboard: `docs/runbooks/try-it.md`. Not for every pull request.

## Keeping it short

Nine lines at most. A new one comes from a mistake that got through, with its issue.
When a line catches something, add `Caught #N (2027-03)` to it. One that catches
nothing in six months is deleted. If a script learns to see it, it leaves the list the
same day.
