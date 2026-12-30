/**
 * What closing a phase looks at (#501): the rejections, the bugs and the reverts since it
 * started. `npm run monday` shows them, and an open issue that was rejected twice.
 */
const WAYS = 'cut scope, split it, or a throwaway experiment';
/** Anybody can comment on a public repository: only these write a rejection that counts. */
const TRUSTED = ['OWNER', 'MEMBER', 'COLLABORATOR'];

/** The comments that start with `Rejected by centinela:`. Only its class is passed on. */
export function rejections(comments) {
  return comments.flatMap((c) => {
    const said = (c.body ?? '').match(/^\s*Rejected by centinela:(.*)/)?.[1];
    if (said === undefined || !TRUSTED.includes(c.author_association)) return [];
    const why = said.trim().match(/^[A-Z]+(?:_[A-Z]+)+\b/)?.[0] ?? 'unclassified';
    return [{ issue: Number(c.issue_url.split('/').pop()), why, at: c.created_at }];
  });
}

export function reverts(log) {
  return log.split('\n').filter((s) => /^(Revert "|revert(\([^)]*\))?!?:)/.test(s));
}

/** Open issues that have to go back to a person. */
export function rejectedTwice(rejected, open, titleOf = (i) => i.title) {
  return open.flatMap((i) => {
    const times = rejected.filter((r) => r.issue === i.number).length;
    return times < 2 ? [] : [`#${i.number} ${titleOf(i)}: rejected ${times} times: ${WAYS}`];
  });
}

/** The day the goal was written in the roadmap: that is when its phase started. */
export function phaseStart(ask, roadmap, goal) {
  if (!goal) return null;
  const days = ask('git', ['log', '--format=%cs', `-S**Goal:** ${goal}`, '--', roadmap]);
  return days?.trim().split('\n').at(-1) || null;
}

/**
 * The three lists of a phase, or `null` for one that could not be loaded.
 * `list` asks GitHub for a path; `ask` runs a command.
 */
export function gather({ list, ask, since, isBug, titleOf = (i) => i.title }) {
  const from = `since=${since}T00:00:00Z&per_page=100`;
  const comments = list(`issues/comments?sort=created&direction=desc&${from}`);
  const issues = list(`issues?state=all&${from}`);
  const log = ask('git', ['log', `--since=${since}T00:00:00`, '--format=%s']);
  return {
    Rejections:
      comments &&
      rejections(comments)
        .filter((r) => r.at >= since)
        .map((r) => `#${r.issue}: ${r.why}`),
    Bugs:
      issues &&
      issues
        .filter((i) => !i.pull_request && i.created_at >= since && isBug(i))
        .map((i) => `#${i.number} ${titleOf(i)}`),
    Reverts: log === null ? null : reverts(log),
  };
}
