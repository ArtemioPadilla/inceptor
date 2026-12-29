# Quality with a number

Nobody asks for these until they are missing.

**When:** an issue is being planned, before anything is built. Not for documentation,
tests or tooling.

**How:** walk through the six and keep the ones whose absence somebody would notice: up
to three. If none is left, say why in one line. Change the number of the example, it is
not a default.

**Who:** `prometeo` proposes. The person who approves the issue accepts the number or
changes it. `centinela` checks it like any other criterion.

1. **Slow answer.** It waits for something outside the page.
   _"In 1 second it says that it is working, and in 10 seconds it offers to try again. Fails: 1 second with nothing new on the screen, or 10 with no way out."_
   Measured by: a test with a `fetch` that never answers and a fake clock
   (`vi.useFakeTimers({ shouldAdvanceTime: true })`, or `userEvent` waits forever).
2. **No connection.** It sends or saves what somebody wrote.
   _"0 characters are lost when the send fails. Fails: any field that comes back empty."_
   Measured by: a test with a `fetch` that rejects, which reads the fields afterwards.
3. **Double submit.** It creates, sends, books or charges.
   _"Two clicks send 1 request. Fails: 2 requests."_
   Measured by: a test that double-clicks before the answer comes, and counts. If there is
   a server, a second test sends it the same request twice and counts what was saved.
4. **Expected volume.** It shows a list that grows.
   _"With 5,000 rows it draws 100 rows at most. Fails: 101 drawn, or none."_
   Measured by: a test with that many invented rows, which counts the ones on the page.
   Give the box that scrolls a height: jsdom has none, and a table that draws only what fits
   draws nothing. How smooth it feels on a phone is not measured by that.
5. **Personal data.** It asks for, keeps or sends something about a person.
   _"0 fields about a person in the address, the console or a request to somebody else. Fails: any."_
   Measured by: a test that fills in the form with an invented name and looks for it there.
   Add how many days it is kept, if it is kept.
6. **Cost of services.** It calls something that charges, or that has a quota.
   _"One search makes 1 call, however fast somebody types. Fails: 2 calls."_
   Measured by: a test that types a word and counts. The bill of the month is not measured
   by that.

## How to write one

```markdown
<what, with a number and its unit>. Fails: <the limit>. Measured by: <test file or command>
```

- "Fast", "many" and "secure" are not numbers.
- Say where the number comes from: what the person asked for, what happens today, or a
  guess. A guess is fine if it says so.
- It is written once, under the quality numbers, with the answer you suggest already in it.
- The test can be one that does not exist yet. Name the file it will be in.
- When nothing here can measure it, write `Not measured: needs <what>` in place of the
  last part: a real phone, a week of use, the provider's bill. It stays in the pull
  request under "Not verified", and nobody calls it met.
- Do not ask again for what `npm run check` measures: the size of each page is in
  `performance-budgets.json`.
