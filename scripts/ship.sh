#!/usr/bin/env bash
# `npm run ship` runs the full local check, pushes the branch and opens a PR
# from .github/PULL_REQUEST_TEMPLATE.md. Refuses to ship from main.
#
#   npm run ship              at a terminal: opens the PR in the browser to finish it
#                             without one (an agent): leaves the text to fill in
#   npm run ship -- --body    only prints that text
set -euo pipefail

# The template, with the commits as a first summary and the issue they name.
body() {
  local base commits issue tdd="" fix=""
  base="$(git merge-base HEAD origin/main 2>/dev/null || git merge-base HEAD main 2>/dev/null || true)"
  commits="$(git log --reverse --format='- %s' ${base:+"$base"..HEAD})"
  issue="$(grep -oE '#[0-9]+' <<<"$commits" | tail -1 || true)"
  [ -f scripts/check-tdd.mjs ] && tdd="$(node scripts/check-tdd.mjs ${base:+"$base"} || true)"
  # Only the lines themselves: not the sentence that says there are none, or what is missing.
  [ -f scripts/fix-lines.mjs ] && fix="$(node scripts/fix-lines.mjs ${base:+"$base"} |
    grep -E '^((Introduced by|Should have caught it|Prevented now by):|$)' || true)"
  COMMITS="$commits" ISSUE="$issue" TDD="$tdd" FIX="$fix" awk '
    /^## TDD evidence/ && ENVIRON["TDD"] { print; print "\n" ENVIRON["TDD"]; next }
    /^## If this fixes a bug/ && ENVIRON["FIX"] { print; print "\n" ENVIRON["FIX"]; next }
    /^Closes #[[:space:]]*$/ { print ENVIRON["COMMITS"] "\n"; print "Closes " (ENVIRON["ISSUE"] ? ENVIRON["ISSUE"] : "#"); next }
    { print }
  ' .github/PULL_REQUEST_TEMPLATE.md
}

if [ "${1:-}" = "--body" ]; then
  body
  exit 0
fi

branch="$(git branch --show-current)"
if [ "$branch" = "main" ]; then
  printf "\033[31mship: refusing to push from main\033[0m — checkout a feature branch first\n" >&2
  exit 2
fi

# Refuse on a dirty tree — half-shipped commits surprise centinela later.
if [ -n "$(git status --porcelain)" ]; then
  printf "\033[31mship: working tree is dirty\033[0m\n" >&2
  git status --short >&2
  printf "Commit or stash, then run \`npm run ship\` again.\n" >&2
  exit 2
fi

# Full check first — fail fast before pushing.
printf "\033[36m→ running npm run check\033[0m\n"
npm run check

# Push (creates remote tracking on first run, fast-forwards otherwise).
printf "\033[36m→ pushing %s\033[0m\n" "$branch"
git push -u origin "$branch"

if gh pr view >/dev/null 2>&1; then
  printf "\033[36m→ PR already exists; opening in browser\033[0m\n"
  gh pr view --web
  exit 0
fi

# The title is the last commit that is not a test.
title="$(git log -20 --format='%s' | grep -vE '^test(\(|:)' | head -1 || true)"
file="$(mktemp "${TMPDIR:-/tmp}/pr-body.XXXXXX")"
body >"$file"

# A browser takes the text in the address, which has a limit, so it can fail.
if [ -t 0 ] && [ -t 1 ] && gh pr create --title "$title" --body-file "$file" --web; then
  rm -f "$file"
else
  printf "\033[36m→ pushed; the PR is not open yet\033[0m\n"
  printf 'Fill in %s, then run:\n' "$file"
  printf 'gh pr create --title "%s" --body-file %s\n' "$title" "$file"
fi
