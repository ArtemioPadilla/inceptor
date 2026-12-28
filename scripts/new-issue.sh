#!/usr/bin/env bash
# Starts an issue from docs/templates/issue.md, the one place the format lives.
#
#   npm run new-issue                 normal size
#   npm run new-issue -- small        or: normal, full
#
# With a person at the terminal it opens the text in their editor, then files it
# with a label taken from the branch name. Without one (an agent, a pipe) it
# prints the text and files nothing.
set -euo pipefail
cd "$(dirname "$0")/.."

template="docs/templates/issue.md"
size="${1:-normal}"

# The first ```markdown block under "## <size>".
block() {
  awk -v want="## $1" '
    /^## /        { here = ($0 == want) }
    /^```$/       { if (inside) exit }
    inside        { print }
    here && /^```markdown$/ { inside = 1 }
  ' "$template"
}

case "$size" in
  small) body="$(block Small)" ;;
  normal) body="$(block Normal)" ;;
  full) body="$(block Normal)"$'\n\n'"$(block Full)" ;;
  *)
    printf 'new-issue: "%s" is not a size. Use small, normal or full.\n' "$size" >&2
    exit 2
    ;;
esac

if [ ! -t 0 ] || [ ! -t 1 ]; then
  printf '%s\n' "$body"
  printf 'Fill it in, save it to a file and run: gh issue create --title "..." --body-file <file>\n' >&2
  exit 0
fi

branch="$(git branch --show-current)"
case "$branch" in
  phase-0/*) labels="phase-0 type:chore" ;;
  phase-[1-7]/*) labels="${branch%%/*} type:feat" ;;
  feat/*) labels="type:feat" ;;
  fix/*) labels="type:fix" ;;
  chore/* | docs/*) labels="type:${branch%%/*}" ;;
  *) labels="" ;;
esac

draft="$(mktemp "${TMPDIR:-/tmp}/issue.XXXXXX")"
printf '%s\n' "$body" >"$draft"
# Unquoted on purpose: EDITOR can carry arguments, as in "code --wait".
${VISUAL:-${EDITOR:-vi}} "$draft"

if [ "$(cat "$draft")" = "$body" ]; then
  rm -f "$draft"
  echo "Nothing written, nothing filed."
  exit 0
fi

# `gh issue create` stops at a label the repository does not have.
args=()
if [ -n "$labels" ]; then
  existing="$(gh label list --limit 200 --json name --jq '.[].name' || true)"
  for l in $labels; do
    if grep -qixF -- "$l" <<<"$existing"; then
      args+=(--label "$l")
    else
      echo "Filing without the label $l: GitHub does not have it."
    fi
  done
fi

# gh asks for the title. ${args[@]+...} is for the bash 3.2 that macOS ships.
if gh issue create --body-file "$draft" ${args[@]+"${args[@]}"}; then
  rm -f "$draft"
else
  echo "Not filed. Your text is in $draft"
  exit 1
fi
