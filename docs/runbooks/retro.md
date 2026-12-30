# Closing a phase

For the maintainer, or the session that helps them, when the goal of **Now** is reached or its
time is over. One sitting, one page, one improvement.

## The page

1. Gather: `npm run monday -- --retro`. It lists the rejections, the bugs and the reverts since
   the goal was written. When it cannot tell that day, add `--since YYYY-MM-DD`.
2. With nothing to gather, say so and close the phase. Do not fill in the rest.
3. Answer in a line or two each:
   - What pushed us?
   - What slowed us down?
   - What risk is coming?
   - Where are we going?
4. Take what repeated most and ask why. Ask why of the answer too, until it reaches something
   that a test or a script can prevent. "We were not careful" is not there yet.
5. File one issue for it, and only one, with the four answers and the chain of whys in its
   text. Whatever else there is comes back if it repeats.

The next time, look first at whether that issue is done.

## During the phase: the second rejection

Each time `centinela` rejects an issue, the session writes a comment on it that starts with
`Rejected by centinela:` and the failure class. That is what step 1 counts.

At the second one the work stops, whatever failed, and the maintainer chooses:

- **Cut scope**: what is left without the part that fails.
- **Split it**: slices that somebody can use on their own.
- Or a **throwaway experiment**: one question, answered with code that is not kept.

In short: cut scope, split it, or try a throwaway experiment. There is no third attempt at the
same thing.
