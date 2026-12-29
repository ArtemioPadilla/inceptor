# Try it before a release that matters

Checks and agents look for what somebody thought of. These two find the rest, and only
a person can do them.

**When:** before a release that matters: people will see it for the first time, their
main task changes, or it is about to be announced. Not for every pull request: that is
`.claude/checklists/before-merge.md`.

**How:** read, then do. Half an hour alone. Then fix what it found, and watch somebody
else: about half an hour for each person.

**Who:** a person. An agent can prepare the mission and write the issues afterwards. An
agent that pretends to be a person does not count.

## Without a script

1. **Choose a mission.** One sentence about what somebody wants to get done and what
   worries you: "Send a message from a phone with a bad connection, and see what is
   lost". Not a list of steps.
2. **Set a clock for 20 to 30 minutes.** Use a copy where nothing you do reaches anybody:
   check out the branch, run `npm run dev -- --host` and open the address it prints. Use
   invented data. Follow what looks odd, even if it leaves the mission.
3. **Write as you go**, in a file outside the repository:

   ```markdown
   Mission:
   What I tried:
   What surprised me:
   What I did not look at:
   ```

4. **Stop when the clock rings.** What is left is another mission.

If nothing comes to mind: do it backwards, leave half way and come back, paste something
very long, use only the keyboard, change your mind at the last step.

## Watching somebody

Three to five people like the ones it is for, one at a time, who have not seen it. More
than five mostly repeat what the first ones showed
([NN/g](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/)). Two of
them will do if that is all you have.

Use the same copy, and hand them an invented name and email on a piece of paper, so
nobody types their own. Before they start, tell them what you will write down and that
they can stop whenever they want. Give them one task, in their own words and not in the words of the screen:
"You want to hear when the next course opens", not "Use the subscription form".

Let them be stuck: that is what you came to see. After two minutes in the same place, or
if they look upset, help them, write that you did, and go on.

**Say:**

- "We are testing the page, not you."
- "Tell me what you are thinking, out loud."
- "What would you do if I were not here?", when they ask you something.

**Never say:**

- Where to click, or the name of a button.
- "Do you like it?", or "Would you use it?". Watch what they do.
- Why it was made that way. If you have to explain it, write that down.

**Write down:**

- Whether they finished, with help or without it.
- Where they stopped, went back or were wrong about what would happen.
- The words they used for things.

The notes have no names, no recordings and nothing that says who it was: "person 1",
"person 2". Delete them when their findings have a place.

## What you found

On the same day, each finding ends in one of two ways: it is an issue, or it is dropped,
with the reason. Something that stopped two people is an issue, always.

Then add a line at the end of the table, also when there was nothing. A session is one
mission: half an hour alone, or all the people who tried the same task. "How" is alone or
watched, and "Found" holds the issues, what was dropped and why, or `nothing`. Like this:
`| 2027-01-15 | watched, 3 people | Hear about the next course | #12, #13 |`.

After three sessions in a row with `nothing`, delete this page and the lines that point to
it. It did not earn its half hour.

## Sessions

| Date | How | Mission | Found |
| ---- | --- | ------- | ----- |
