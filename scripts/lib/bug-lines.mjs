/**
 * The three lines of a fix (#500): where the bug came from, what should have caught it and
 * what prevents it now. `scripts/fix-lines.mjs` asks for them and `npm run monday` counts
 * the second one.
 */
export const KEYS = ['Introduced by', 'Should have caught it', 'Prevented now by'];
const LINE = new RegExp(`^\\s*(?:[-*]\\s+)?\\**(${KEYS.join('|')})\\**\\s*:\\**(.*)$`, 'i');

/** The answers to each of the three, in order. A comment or a `<placeholder>` is not one. */
export function bugLines(text) {
  const found = KEYS.map(() => []);
  for (const line of (text ?? '').replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)) {
    const [, key, value] = line.match(LINE) ?? [];
    if (!key) continue;
    const answer = value.trim();
    if (answer && !/^<.*>$/.test(answer))
      found[KEYS.findIndex((k) => k.toLowerCase() === key.toLowerCase())].push(answer);
  }
  return found;
}

/** The check an answer names first: in backticks, or up to the first pause. */
function checkName(answer) {
  const text = answer.replace(/^[*_]+/, '');
  const name =
    text.match(/^`([^`]+)`/)?.[1] ??
    text
      // A colon inside a name, as in `check:links`, is not a pause.
      .split(/[,;(—]|:(?=\s|$)|\.(?:\s|$)| - /)[0]
      .trim()
      .toLowerCase();
  // It comes from a pull request and goes to a terminal: no control characters.
  const clean = name.replace(/\p{Cc}/gu, '').slice(0, 40);
  return clean.match(/^(nobody|unknown)\b/i)?.[1]?.toLowerCase() ?? clean;
}

/** Which check should have caught each of the latest bugs, the one that let the most through first. */
export function countChecks(pulls, limit = 20, mark = (_pr, name) => name) {
  const names = pulls
    .filter((pr) => pr.merged_at)
    .sort((a, b) => b.merged_at.localeCompare(a.merged_at))
    .flatMap((pr) => {
      const [, caught] = bugLines(pr.body);
      if (caught.length > 0) return caught.map((answer) => mark(pr, checkName(answer)));
      return /^fix\b/.test(pr.title) ? ['not said'] : [];
    })
    .slice(0, limit);
  const counts = new Map();
  for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
  const last = (check) => ['unknown', 'not said'].indexOf(check);
  const rows = [...counts]
    .map(([check, bugs]) => ({ check, bugs }))
    .sort(
      (a, b) => last(a.check) - last(b.check) || b.bugs - a.bugs || a.check.localeCompare(b.check),
    );
  return { bugs: names.length, rows };
}
