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

node "$root/scripts/init.mjs" --name 'Registry lean check' --out "$scratch/lean"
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
cat >"$scratch/external/astro.config.mjs" <<'JS'
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({ integrations: [react()], vite: { plugins: [tailwindcss()] } });
JS
cat >"$scratch/external/tsconfig.json" <<'JSON'
{
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": {
    "paths": { "@/*": ["./src/*"] },
    "jsx": "react-jsx",
    "jsxImportSource": "react",
    "skipLibCheck": true
  }
}
JSON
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
    cat >src/components/RegistryExample.tsx <<'TSX'
import { useState } from 'react';
import { SliderField } from '@/components/ui/slider-field';
import { CommandPalette } from '@/components/ui/command-palette';

export default function RegistryExample() {
  const [value, setValue] = useState(300);
  return (
    <>
      <SliderField label="Budget" min={0} max={1000} value={value} onValueChange={setValue} />
      <CommandPalette items={[{ label: 'Budget', onSelect: () => setValue(300) }]} />
    </>
  );
}
TSX
    cat >src/pages/registry-smoke.astro <<ASTRO
---
import '@/styles/$style.css';
import RegistryExample from '@/components/RegistryExample';
import { BlockAppLayoutIconCollapse } from '@/components/islands/BlockAppLayoutVariants';
import InstallButton from '@/components/islands/InstallButton';
---
<html lang="en">
  <head><meta charset="utf-8" /><title>Registry smoke</title></head>
  <body>
    <h1>Registry smoke</h1>
    <RegistryExample client:load />
    <div style="height: 24rem"><BlockAppLayoutIconCollapse client:load /></div>
    <InstallButton client:load />
  </body>
</html>
ASTRO
    npm run check:astro
    npm run build
    test -s dist/registry-smoke/index.html
    printf 'Registry install and build passed for %s\n' "$host"
  )
done
