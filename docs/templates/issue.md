# How we write an issue

One format, three sizes. Pick the size by asking how likely it is that someone
builds the wrong thing from this text, not by how much work it is.

| Size       | When                                                                                      |
| ---------- | ----------------------------------------------------------------------------------------- |
| **Small**  | There is one way to read it: an obvious bug, a typo, a bump. One line in each section.    |
| **Normal** | Someone will notice the change. Start here if in doubt.                                   |
| **Full**   | It is hard to undo, it touches accounts, money or personal data, or it needs several PRs. |

`npm run new-issue -- small` (or `normal`, or `full`) opens it in your editor and
files it. Agents get the text printed, fill it in and file it with
`gh issue create`. Write in the project's language and keep the headings, so
everyone finds the same section in every issue. A section with nothing to say
gets "none", which tells the reader somebody thought about it.

`prometeo` reads it before anything is built and lists what is still open. The
answers go at the end of the issue, under `### Decisions`.

This file is the only source: the script reads the blocks below, and a test
keeps the web forms the same.

## Small

```markdown
### Problem

<!-- What happens today, and where. Paste the exact error if there is one. -->

### Expected result

<!-- What should happen instead. -->

### How to check it

<!-- The steps that show it today, and pass once it is done. -->
```

## Normal

```markdown
### Who needs it

<!-- Who, and what they cannot do today. In an app, name the role, and say what the other roles see. -->

### Problem

<!-- What happens today, with the evidence: a number, a link, a quote, a screenshot. Not the solution. -->

### Expected result

<!-- What that person can do once this is merged. -->

### Criteria

<!-- Each one can be answered yes or no by using the product. "If it fits" is what gets cut first. -->

1. (must)
2. (must)
3. (if it fits)

### When it fails

<!-- What the person sees when it does not work: no connection, wrong data, no permission, nothing to show, a double click. What is kept of what they wrote. -->

### Out of scope

<!-- What a reasonable reader would expect here and will not get. -->

### Appetite

<!-- The most this is worth: a small PR, a PR, a few PRs. If it does not fit, cut scope instead of adding time. -->

### Depends on

<!-- Issues that must close first, as in #12, #15. Or "none". -->
```

## Full

Everything in Normal, plus the sections below that apply. Delete the others.

```markdown
### Rough idea

<!-- The approach, in a few lines or a sketch, and what was ruled out and why. -->

### Data on screen

<!-- For a table, chart or number: which decision it helps someone make, how old it can be and still help, and what shows when it is older than that. -->

### What could go wrong

<!-- The part most likely to eat the appetite, and what to do if it does. Who else is affected if this ships broken. -->

### Open questions

<!-- Each with the answer you would choose, so the reply can be "yes". -->
```
