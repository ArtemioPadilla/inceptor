# Tauri desktop wrapper

Operator runbook for the opt-in Tauri v2 desktop shell added by
`scripts/add-tauri.mjs`. This wraps the existing static build
(`npm run build` → `dist/`) in a native window for Windows/macOS/Linux.
It does not touch the web build path — `npm run dev` / `npm run build`
work exactly as before.

## Prerequisites (local dev only — not required for CI)

1. **Rust toolchain** — GitHub Actions runners ship one preinstalled;
   locally, install via [rustup](https://rustup.rs/) if you don't have one:
   ```bash
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   ```
2. **Linux only** — Tauri's WebView needs system packages. Check
   [Tauri's official prerequisites doc](https://v2.tauri.app/start/prerequisites/)
   for your distro's current package names (these have changed between
   webkit2gtk versions before — don't assume a list here is still current).
3. **Tauri CLI** — installed as a `devDependency` by `npm install` once
   this scaffold has been added to your project.

## Add Tauri to a lean project

From the generated project's root, run the installer in your Inceptor
checkout. This example assumes the two projects are siblings.

```bash
node ../inceptor/scripts/add-tauri.mjs --name "My App" --identifier com.example.myapp
```

The installer creates `src-tauri/tauri.conf.json` with the selected identifier
and adds `tauri:dev` and `tauri:build` to your package scripts. On macOS, verify
the app opens from the native bundle and its assets and keyboard navigation
work in the WebView.

## First run

```bash
npm install
npx tauri icon <path-to-a-512x512+-source.png>   # generates src-tauri/icons/*
npm run tauri:dev
```

Point `tauri icon` at any 512×512+ source PNG your project has — Inceptor's
own repo ships one at `public/icons/pwa-512.png`, but a
`create-inceptor-app`-generated project only writes `public/favicon.svg` by
default and has no `public/icons/` directory; you may need to add a source
PNG first (e.g. exported from your app's logo) before this command works.

## Production build

```bash
npm run build          # produces dist/, same as the web build
npm run tauri:build    # produces a native installer under
                        # src-tauri/target/release/bundle/
```

Build with a plain `npm run build` (no `ASTRO_BASE` set) — a subpath `base`
breaks asset resolution inside the desktop WebView; the desktop app is not
deployed under a URL subpath the way the web version is. (This repo's own
GitHub Pages deploy sets `ASTRO_BASE=/inceptor` — don't carry that env var
into a Tauri build.)

The bundle format Tauri produces is OS-dependent (`.dmg`/`.app` on macOS,
`.msi`/`.exe` on Windows, `.deb`/`.AppImage` on Linux) — `tauri.conf.json`
deliberately doesn't pin a specific target list, so Tauri builds whatever's
appropriate for the OS it's running on.

## No Content-Security-Policy is applied by default

`app.security.csp` is unset/null in the generated `tauri.conf.json` — the
`security` block isn't present at all. That means Tauri's IPC hardening and
page CSP are both off in the scaffold as shipped. Set a real policy (see
[Tauri's security docs](https://v2.tauri.app/security/csp/)) before shipping
this to real users; this needs care, since a wrong CSP can silently break
asset loading (styles, scripts, fonts) if the `style-src`/`script-src`/nonce
handling isn't verified against how the Astro build actually emits assets.

## What this scaffold does NOT do

- **No code signing.** Every build from this scaffold is unsigned. On
  macOS in particular, some OS permissions (e.g. Full Disk Access) bind to
  a signed bundle's identity — an unsigned app loses that permission on
  every rebuild. If your project needs this, set up a real Apple
  Developer / Windows code-signing certificate yourself; that's a
  per-project decision this template doesn't make for you.
- **No auto-update.** Tauri has an updater plugin; not wired in here.
- **No store distribution.** This is a local/direct-download desktop
  build, not a Mac App Store or Microsoft Store submission pipeline.
- **No mobile.** iOS/Android is a separate, not-yet-built addition
  (tracked in ROADMAP.md as Epic 29b).

## Title bar drawn by your page (macOS), opt-in

```bash
node scripts/add-tauri.mjs --name "My App" --identifier com.example.myapp --chrome overlay
```

On macOS the window gets `titleBarStyle: "Overlay"`, a hidden title and the traffic
lights at (16, 18), so your header and the window chrome are one surface. Windows and Linux
keep their system title bar (these options are macOS-only in Tauri). The option names were
checked against Tauri's `config.schema.json` (2.13); nothing here was run on a Mac, so try it
on one before you rely on it. Two things are yours to do in the page:

1. Mark the header as a drag region, or the window cannot be moved:
   `<header data-tauri-drag-region>…</header>`. This needs the
   `core:window:allow-start-dragging` permission, which `--chrome overlay` adds to
   `src-tauri/capabilities/default.json` (`core:default` does not include it).
2. Leave about 80 px on the left of the header for the traffic lights, on macOS only (for
   example a class set from `navigator.userAgent`), and keep interactive controls out of the
   drag region.

## What was verified

Options and APIs were checked against Tauri's schema and source. Nothing here has run on a Mac:
the overlay title bar, the traffic lights and the drag region are untried (#389).

## The app menu (what Tauri gives you by default)

Answered from Tauri's documentation and source (issue #389), not yet seen on a Mac,
a Windows or a Linux machine:

- **macOS:** Tauri's builder installs a default menu bar unless you set your own
  or turn it off (`tauri::Builder::enable_macos_default_menu(false)`, added in
  Tauri 1.0.3 and kept in 2). It is `Menu::default`: an app-name submenu that
  ends with Quit, File (Close Window), Edit (Undo, Redo, Cut, Copy, Paste,
  Select All) so text fields get their shortcuts, View (Fullscreen), Window and an
  empty Help (read in the source on 2026-12-31, not seen on a Mac).
- **Windows and Linux:** no menu by default. `Menu::default` exists on both and
  puts Quit in a File-style submenu, but nothing attaches it for you.
- **What to do (playbook PLAT-8):** keep the macOS default until the product
  has commands of its own; then build one with `MenuBuilder` /
  `SubmenuBuilder` and set it with `app.set_menu`, keeping the Edit submenu
  (without it, ⌘C and ⌘V stop working in text fields). On Windows and Linux
  add a menu only for real commands; the window's own controls are enough
  otherwise.

Sources: [Tauri 2, Window Menu](https://v2.tauri.app/learn/window-menu/);
[`Menu::default` in tauri 2.9](https://docs.rs/crate/tauri/2.9.2/source/src/menu/menu.rs);
[Tauri 1.0.3 release notes](https://v2.tauri.app/fr/release/tauri/v1.0.3/).

## Capabilities

`src-tauri/capabilities/default.json` grants only `core:default` — no
shell execution, filesystem access, or system tray. If your project needs
more, extend this file deliberately; see
[Tauri's capabilities docs](https://v2.tauri.app/security/capabilities/).

## Cross-origin gotcha to watch for

A Tauri desktop WebView's origin is **not** your production domain (it's
typically `tauri://localhost` or `https://tauri.localhost`, depending on
platform — verify the exact value for your Tauri version if this matters
to you). If your project has any code that compares against a hardcoded
origin string — a service-worker scope guard, a CORS allowlist on an API
route — audit it before relying on that code path inside the desktop app.
Inceptor's own scaffold has no such code as of this writing (its PWA
manifest uses a relative `scope`/`start_url`, not a full origin), but
it's easy to introduce one later without realizing it only breaks inside
a wrapped WebView.

## Troubleshooting

- **Blank/white window** — the dev server (`npm run dev`) didn't finish
  starting before Tauri tried to load it. Wait for the local URL to print,
  then retry `npm run tauri:dev`.
- **Build fails on Linux with a webkit2gtk error** — see the
  prerequisites link above; package names shift between Tauri/webkit2gtk
  releases.
- **Icon errors** — re-run `npx tauri icon <path-to-your-source.png>` (see
  "First run" above for which source PNG to point it at); the generated
  files under `src-tauri/icons/` are gitignored and always regenerate from
  that one source PNG.
