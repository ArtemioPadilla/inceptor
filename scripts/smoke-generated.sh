#!/usr/bin/env bash
set -euo pipefail

archetype="${1:?Provide static, backend-node or backend-flask}"
case "$archetype" in
  static|backend-node|backend-flask) ;;
  *) echo "Unknown archetype: $archetype" >&2; exit 2 ;;
esac

scratch="$(mktemp -d)"
server_pid=
cleanup() {
  if [[ -n "$server_pid" ]]; then kill "$server_pid" 2>/dev/null || true; fi
  rm -rf -- "$scratch"
}
trap cleanup EXIT

node scripts/init.mjs --name "Smoke $archetype" --out "$scratch/app" --archetype "$archetype" </dev/null
cd "$scratch/app"
npm install --no-audit --no-fund
npm ci --no-audit --no-fund
npm run check
grep -q "Smoke $archetype" dist/index.html

if [[ "$archetype" == static ]]; then exit 0; fi

# Both backends implement the same health contract. Use no inherited credentials.
cd server
if [[ "$archetype" == backend-node ]]; then
  npm ci --no-audit --no-fund
  PORT=18787 GITHUB_TOKEN= REPO_SLUG=example/smoke ./node_modules/.bin/tsx src/index.ts &
else
  python3 -m venv "$scratch/venv"
  "$scratch/venv/bin/pip" install --disable-pip-version-check -r requirements.txt
  PORT=18787 GITHUB_TOKEN= REPO_SLUG=example/smoke "$scratch/venv/bin/python" -m flask --app app run --port 18787 &
fi
server_pid=$!
ARCHETYPE="$archetype" node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { setTimeout } from 'node:timers/promises';

let response;
for (let attempt = 0; attempt < 30; attempt++) {
  try {
    response = await fetch('http://127.0.0.1:18787/api/health', { signal: AbortSignal.timeout(1000) });
    break;
  } catch {
    await setTimeout(250);
  }
}
assert.equal(response?.status, 200);
const health = await response.json();
assert.equal(health.status, 'ok');
assert.equal(health.service, process.env.ARCHETYPE.slice('backend-'.length));
assert.equal(health.repo, 'example/smoke');
assert.equal(health.githubAuth, 'anonymous');
JS
