# Branch protection — recommended setup

The rules this scaffold is designed for. A person turns them on, once per
repository: GitHub does not read them from the repo, and nothing here checks
that they are on.

## What this enforces

1. `main` is never pushed to directly: every change goes through a PR.
2. A PR cannot merge until its CI passes. Until you set this, a red PR can.
3. History on `main` stays linear, so `git log --oneline` reads as the list of
   shipped changes.
4. The rules apply to admins too. Agents work with your account, so a rule that
   exempts you exempts them.

## One-shot setup via gh CLI

Replace `<owner>/<repo>`. Requires `gh auth login` first. This **replaces** the
current protection of `main`; look at it first with
`gh api repos/<owner>/<repo>/branches/main/protection`.

```bash
gh api -X PUT repos/<owner>/<repo>/branches/main/protection --input - <<'JSON'
{
  "required_status_checks": {
    "strict": false,
    "contexts": [
      "Build & Check",
      "Lint workflows (actionlint)",
      "server-node tests",
      "server-flask tests"
    ]
  },
  "enforce_admins": true,
  "required_pull_request_reviews": { "required_approving_review_count": 0 },
  "restrictions": null,
  "required_linear_history": true,
  "allow_force_pushes": false,
  "allow_deletions": false
}
JSON
```

A generated project keeps only the checks it has: the first two, plus
`server tests` if it has a backend.

## Why these values

- **Check names** are the `name:` of each job in `.github/workflows/ci.yml`.
  GitHub waits forever for a required check that nothing reports, so a wrong
  name blocks every PR. `src/tests/deploy-after-ci.test.ts` compares this list
  with the workflow.
- **`Changes gate` is not required**: its own `if` can skip it, and a skipped
  job counts as passed. The generated-project smoke and the visual run do not
  report on every PR, so requiring them would block the ones they skip.
- **`strict: false`**: `true` asks to update every branch before merging, and
  each update runs CI again (`AGENTS.md`, rule 3).
- **Zero approvals**: GitHub does not let you approve your own PR, so with one
  maintainer any other number blocks every merge. Raise it to 1 when a second
  person joins.
- **No required signatures**: the sub-agents commit without a key, and GitHub
  signs the squash commit itself.

## If you are locked out

A broken check with `enforce_admins` on blocks the fix too. Turn that one rule
off, merge, and turn it back on:

```bash
gh api -X DELETE repos/<owner>/<repo>/branches/main/protection/enforce_admins
gh api -X POST repos/<owner>/<repo>/branches/main/protection/enforce_admins
```
