# Device checklist (about 10 minutes per device)

**When:** before you close an issue that asks for a real device, and before you
publish a change to the glass header, the 3D hero, the installed app, or the desktop
and Android builds. Not for every pull request: that is
`.claude/checklists/before-merge.md`.

**How:** read, then do. Take only the block of the device you have in your hand.

**Who:** whoever has the device.

Automated checks run in Chromium, Firefox and WebKit, but some behaviour only
shows on real hardware. Each block below covers one open issue. Write down
the device, OS version, browser and the build you tested (the commit on
<https://artemiop.com/inceptor/> or a local `npm run preview`), mark each line
pass or fail, and attach a screenshot for every fail. Post the result on the
issue; anything that fails becomes its own issue.

## Safari (macOS and iOS) and Firefox: glass and the 3D hero (#388)

Pages: `/blocks/hero-media/`, `/` and any page with the site header.

Already checked in CI on WebKit and Firefox engines (`visual.yml` with
`cross_browser`, `tests/visual/public-engines.spec.ts`): glass turns solid with
`data-glass="off"`, with Increase Contrast (emulated) and with the toolbar
switch; the 3D hero keeps its CSS view under reduced motion and on a software
GPU; the browser toolbar colour follows the theme. What only a real device
shows: the system **Reduce transparency** setting, real GPU drawing of the 3D
scene, and the Safari tab bar and iOS status area taking the colour.

- [ ] The header is frosted when content scrolls under it.
- [ ] macOS System Settings > Accessibility > Display > **Reduce transparency**
      on: the header turns solid after a reload. iOS: Settings >
      Accessibility > Display & Text Size > Reduce Transparency.
- [ ] **Increase contrast** on: the header turns solid.
- [ ] In the console, `document.documentElement.dataset.glass = 'off'`: the
      header turns solid at once.
- [ ] `/blocks/hero-media/`: the `exploded` view shows layers in depth, and
      the `terrain` relief is lit (not flat grey).
- [ ] The `scene3d` hero draws a 3D scene when it scrolls into view. With
      Reduce motion on, it does not animate.
- [ ] Safari, Settings > Advanced > Feature Flags > WebGL off (or Firefox
      `webgl.disabled` = true in `about:config`): the `scene3d` hero shows the
      CSS exploded view instead, with no error.
- [ ] Toggle the theme: the browser toolbar (Safari tab bar, iOS status area)
      follows the page colour in light and dark.

## iPhone and the installed PWA (#411)

- [ ] Safari: open `/demos/`, open **Budget workspace**, change an amount,
      open the command palette, reset the amount, scroll the page.
- [ ] Open **Feedback and diagnostics**, type a sample title and preview the report.
- [ ] Share > Add to Home Screen; open the installed app from the home
      screen. It opens without the Safari UI, and the content clears the
      notch and the home indicator (safe areas).
- [ ] In the installed app, switch on Airplane Mode and reload: the page
      still loads from the cache, and so does any other page of the site (a
      page it never stored shows the browser's error, not the home page).
      Switch it off: the app recovers without reinstalling.

## Mac: the Tauri overlay title bar (#389)

In a project with `npm run add-tauri -- --chrome overlay`, run
`npm run tauri:dev`.

- [ ] The title bar is transparent; the traffic lights sit at the top left
      at the configured position, not on top of content.
- [ ] Dragging the header area moves the window; buttons in the header still
      click.
- [ ] Double-clicking the header zooms the window as in other Mac apps.
- [ ] Note which items the default app menu has (App, Edit, Window…) and
      whether copy and paste work with the keyboard.

## Android: the back gesture (#389)

In a project with `npm run add-tauri-android`, install the debug APK on an
Android 14 or newer device; test with predictive back on and off
(Developer options).

- [ ] With a sheet or dialog open, back closes it and stays on the page.
- [ ] With no layer open and history behind, back goes to the previous page.
- [ ] On the first page, back leaves the app.
- [ ] Nothing happens twice for one back gesture.

## After the checks

Update `docs/runbooks/tauri-desktop.md`, `docs/runbooks/tauri-android.md`
and the playbook's `GLASS-*` caveats with what was verified, on which
device and version.
