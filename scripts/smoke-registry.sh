#!/usr/bin/env bash
set -euo pipefail

base="${1:?Usage: bash scripts/smoke-registry.sh http://localhost:4321}"
base="${base%/}"
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
scratch="$(mktemp -d)"
trap 'rm -rf -- "$scratch"' EXIT
cli=4.24.1
items=(slider-field command-palette navigation app-layout-block pwa)
if [[ "${2:-}" == "--all" ]]; then
  mapfile -t items < <(curl -fLsS "$base/registry.json" | node -e '
    let input = "";
    process.stdin.on("data", chunk => input += chunk);
    process.stdin.on("end", () => console.log(JSON.parse(input).items.map(({name}) => name).join("\n")));
  ')
  (("${#items[@]}" > 25))
fi

node "$root/scripts/init.mjs" --name 'Budget Demo' --out "$scratch/lean" --look product --direction expressive --seed inceptor-looks </dev/null
mkdir -p "$scratch/external/src/styles"
node --input-type=module - "$root/package.json" "$scratch/external/package.json" <<'JS'
import { readFileSync, writeFileSync } from 'node:fs';
const source = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const pick = (names) => Object.fromEntries(names.map((name) => [name, source.dependencies[name] ?? source.devDependencies[name]]));
writeFileSync(process.argv[3], JSON.stringify({
  name: 'registry-astro-check',
  type: 'module',
  scripts: { build: 'astro build', 'check:astro': 'astro check' },
  dependencies: pick(['astro', '@astrojs/react', '@tailwindcss/vite', 'tailwindcss', 'tailwindcss-motion', 'react', 'react-dom']),
  devDependencies: pick(['typescript', '@astrojs/check', '@types/react', '@types/react-dom', '@types/node']),
}, null, 2));
JS
# Compile the snippets as published, including the stylesheet change for lean.
node --input-type=module - "$root/src/content/docs/building/demo-project.md" "$scratch" <<'JS'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
const [guidePath, scratch] = process.argv.slice(2);
const guide = readFileSync(guidePath, 'utf8');
function snippet(path) {
  const after = guide.split('Create `' + path + '`')[1];
  const code = after?.match(/```[a-z]+\n([\s\S]+?)```/)?.[1];
  if (!code) throw new Error(`Missing ${path} in the public adoption guide`);
  return code;
}
for (const host of ['lean', 'external']) {
  const files = host === 'external'
    ? ['astro.config.mjs', 'tsconfig.json', 'src/components/BudgetDemo.tsx', 'src/pages/budget.astro']
    : ['src/components/BudgetDemo.tsx', 'src/pages/budget.astro'];
  for (const path of files) {
    const output = join(scratch, host, path);
    mkdirSync(dirname(output), { recursive: true });
    const code = snippet(path);
    writeFileSync(output, host === 'lean' ? code.replace('@/styles/inceptor.css', '@/styles/global.css') : code);
  }
}
JS
curl -fLsS "$base/r/components.json" -o "$scratch/external/components.json"
curl -fLsS "$base/r/inceptor-theme.css" -o "$scratch/external/src/styles/inceptor.css"

urls=()
for item in "${items[@]}"; do urls+=("$base/r/$item.json"); done
for host in lean external; do
  (
    cd "$scratch/$host"
    if [[ "$host" == lean ]]; then style=global; else style=inceptor; fi
    mkdir -p src/components src/pages
    printf '/* registry smoke original stylesheet marker */\n' >> "src/styles/$style.css"
    cp "src/styles/$style.css" "$scratch/$host.css"
    if [[ "$host" == lean ]]; then
      printf '\n// registry smoke original file marker\n' >> src/lib/utils.ts
    fi
    npm install --no-fund --no-audit --prefer-offline
    # A terminal is required for shadcn's per-file confirmation. Decline
    # overwrites while allowing the installer to finish with its new files.
    python3 - "$cli" "${urls[@]}" <<'PYTHON'
import errno
import os
import pty
import subprocess
import sys

master, slave = pty.openpty()
process = subprocess.Popen(
    ["npx", "--yes", "shadcn@" + sys.argv[1], "add", *sys.argv[2:], "--yes"],
    stdin=slave, stdout=slave, stderr=slave,
)
os.close(slave)
pending = b""
prompt = b"(y/N)"
try:
    while True:
        try:
            chunk = os.read(master, 4096)
        except OSError as error:
            if error.errno != errno.EIO:
                raise
            break
        if not chunk:
            break
        sys.stdout.buffer.write(chunk)
        sys.stdout.buffer.flush()
        pending += chunk
        while prompt in pending:
            _, pending = pending.split(prompt, 1)
            os.write(master, b"n")
        pending = pending[-len(prompt):]
finally:
    os.close(master)
sys.exit(process.wait())
PYTHON
    cmp "$scratch/$host.css" "src/styles/$style.css"
    if [[ "$host" == lean ]]; then grep -q 'registry smoke original file marker' src/lib/utils.ts; fi
    npm run check:astro
    npm run build
    test -s dist/budget/index.html
    printf 'Registry install and build passed for %s\n' "$host"
  )
done
