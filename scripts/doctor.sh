#!/usr/bin/env bash
# Preflight check for the scaffold. Prints what is missing and how to fix it.
# Used by `npm run doctor`.
set -u

ok()   { printf "  \033[32m✓\033[0m %s\n" "$*"; }
warn() { printf "  \033[33m!\033[0m %s\n" "$*"; }
fail() { printf "  \033[31m✗\033[0m %s\n" "$*"; ERRORS=$((ERRORS + 1)); }

ERRORS=0
echo "Preflight: scaffold readiness"
echo

# Node version
if command -v node >/dev/null 2>&1; then
  node_version="$(node --version)"
  # The version package.json asks for: Astro refuses to start on an older one.
  need="$(node -p "require('./package.json').engines.node.replace('>=', '')" 2>/dev/null || echo 22)"
  if node -e "
    const n = (v) => v.split('.').concat(0, 0).slice(0, 3).map(Number);
    const [a, b] = [n(process.versions.node), n('$need')];
    const i = a.findIndex((x, k) => x !== b[k]);
    process.exit(i < 0 || a[i] > b[i] ? 0 : 1)"; then
    ok "node $node_version (>= $need)"
  else
    fail "node $node_version is too old; need >= $need (use nvm or fnm to upgrade)"
  fi
else
  fail "node not found on PATH"
fi

# npm
if command -v npm >/dev/null 2>&1; then
  ok "npm $(npm --version)"
else
  fail "npm not found on PATH"
fi

# gh CLI
if command -v gh >/dev/null 2>&1; then
  ok "gh $(gh --version | head -1 | awk '{print $3}')"
  if gh auth status >/dev/null 2>&1; then
    ok "gh auth: signed in"
  else
    warn "gh auth: not signed in — run \`gh auth login\` for the Inceptor flow to work"
  fi
else
  warn "gh not found — install from https://cli.github.com (needed for /goal, ship, monday)"
fi

# Git working tree
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  if [ -z "$(git status --porcelain)" ]; then
    ok "working tree clean"
  else
    warn "working tree has uncommitted changes (run \`git status\` to see)"
  fi
  branch="$(git branch --show-current)"
  if [ "$branch" = "main" ]; then
    ok "on main branch"
  elif printf "%s" "$branch" | grep -qE '^(phase-[0-9]+/issue-[0-9]+-|chore/|docs/|test/|fix/)' ; then
    ok "branch \`$branch\` follows naming convention"
  else
    warn "branch \`$branch\` does not match Inceptor naming (phase-N/issue-NNN-slug or chore/...)"
  fi
else
  fail "not inside a git repository"
fi

# Dependencies installed
if [ -d node_modules ]; then
  ok "node_modules present"
else
  fail "node_modules missing — run \`npm install\`"
fi

# Astro check
if [ -f astro.config.mjs ]; then
  ok "astro.config.mjs present"
else
  fail "astro.config.mjs missing"
fi

# src/env.d.ts — easy to forget on a selective port; its absence makes
# `import.meta.env` fail type-check with a cryptic ts(2339) error.
if [ -f src/env.d.ts ]; then
  ok "src/env.d.ts present"
else
  fail "src/env.d.ts missing — add '/// <reference types=\"astro/client\" />'"
fi

# Sub-agent write guard: a guard that does not block is worse than none, because
# everyone thinks it works. This fires a forbidden write and expects a "no".
if [ -f .claude/hooks/guard-paths.mjs ]; then
  if guard="$(node .claude/hooks/guard-paths.mjs --self-test 2>&1)"; then
    ok "$guard"
  else
    fail "$guard — check .claude/hooks/guard-paths.mjs and .claude/ownership.json"
  fi
fi

# Governance files (docs/PRINCIPLES.md §6). Presence only: the content is yours
# to choose. The licence is a step of the new-project list, below.
for f in SECURITY.md CODE_OF_CONDUCT.md .github/dependabot.yml \
         .github/PULL_REQUEST_TEMPLATE.md .github/CODEOWNERS; do
  if [ -f "$f" ]; then ok "$f present"; else warn "$f missing (governance baseline)"; fi
done

# Secrets: the check runs before every commit only if the hook is in place.
if hook="$(node scripts/install-hooks.mjs --check)"; then ok "$hook"; else warn "$hook"; fi

# ANTHROPIC_API_KEY (optional but helpful for the Claude triage workflow)
if [ ! -f .github/workflows/claude.yml ]; then
  : # no triage workflow, no key needed
elif [ -n "${ANTHROPIC_API_KEY:-}" ]; then
  ok "ANTHROPIC_API_KEY is set"
else
  warn "ANTHROPIC_API_KEY not set — Claude triage workflow will need it as a GitHub repo secret"
fi

# The steps of a new project (#470): what a script can see of each one. In the
# template itself, the name and the look are not asked for.
echo
echo "Starting a project (.claude/checklists/new-project.md)"
node scripts/check-project.mjs

# Labels the agents and workflows rely on. Prints the commands; creates nothing.
labels="$(node scripts/check-labels.mjs 2>&1)"
if [ $? -eq 0 ]; then
  ok "$labels"
else
  printf "%s\n" "$labels" | while IFS= read -r line; do warn "$line"; done
fi

echo
echo "Placeholder scan"

# API key / secret placeholders
SCAN_DIRS="public src"
PLACEHOLDER_PATTERNS="YOUR_[A-Z_]*_KEY YOUR_[A-Z_]*_TOKEN localhost:3000 http://localhost"
placeholder_hits=0
for pat in $PLACEHOLDER_PATTERNS; do
  # grep -r returns 1 if no match; we only want to flag actual matches
  hits="$(grep -rn --include="*.ts" --include="*.tsx" --include="*.astro" \
            --include="*.mjs" --include="*.json" --include="*.txt" \
            "$pat" $SCAN_DIRS 2>/dev/null | grep -v node_modules || true)"
  if [ -n "$hits" ]; then
    warn "Found placeholder pattern '$pat' in source:"
    printf "%s\n" "$hits" | head -5 | while IFS= read -r line; do
      warn "  $line"
    done
    placeholder_hits=$((placeholder_hits + 1))
  fi
done
if [ "$placeholder_hits" -eq 0 ]; then
  ok "no API-key or localhost placeholder patterns found in source"
fi

echo
if [ "$ERRORS" -gt 0 ]; then
  printf "\033[31m%d issue(s) need attention.\033[0m\n" "$ERRORS"
  exit 1
else
  printf "\033[32mAll critical checks passed.\033[0m\n"
fi
