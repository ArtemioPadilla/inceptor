import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { JSDOM } from 'jsdom';

const root = resolve(process.argv[2] ?? 'dist');
const base = (process.env.ASTRO_BASE ?? '/').replace(/\/$/, '');
const origin = 'https://inceptor-link-check.invalid';
const publicPath = /^\/(?:docs|looks|blocks|gallery|demos|showcase)(?:\/|$)/;

function* htmlFiles(dir) {
  for (const file of readdirSync(dir, { withFileTypes: true })) {
    if (file.isDirectory()) yield* htmlFiles(join(dir, file.name));
    else if (file.name.endsWith('.html')) yield join(dir, file.name);
  }
}

const pages = new Map();
for (const file of htmlFiles(root)) {
  const path =
    '/' +
    relative(root, file)
      .split(sep)
      .join('/')
      .replace(/(^|\/)index\.html$/, '$1');
  const dom = new JSDOM(readFileSync(file, 'utf8'));
  const { document } = dom.window;
  pages.set(path, {
    ids: new Set([...document.querySelectorAll('[id]')].map((element) => element.id)),
    hrefs: [...document.querySelectorAll('a[href]')].map((element) => element.getAttribute('href')),
    demoLinks: [...document.querySelectorAll('a[data-demo-link][href]')].map((element) =>
      element.getAttribute('href'),
    ),
    installItems: [...document.querySelectorAll('[data-install-item]')].map((element) => ({
      name: element.getAttribute('data-install-item'),
      command: element.textContent.trim(),
    })),
    galleryThemes: ['light', 'dark'].filter((theme) =>
      document.querySelector(`[data-demo-example] [data-example-theme="${theme}"] astro-island`),
    ),
    blockIds: [...document.querySelectorAll('[data-toggle-id][id]')].map((element) => element.id),
  });
  dom.window.close();
}

let checked = 0;
const failures = new Set();
for (const [path, { hrefs }] of pages) {
  if (!publicPath.test(path)) continue;
  for (const href of hrefs) {
    const link = new URL(href, origin + base + path);
    if (link.origin !== origin) continue;
    if (!link.pathname.startsWith(base + '/')) {
      failures.add(`${path}: ${href} escapes the deployment base`);
      continue;
    }
    const target = link.pathname.slice(base.length);
    const page = pages.get(target) ?? pages.get(target.replace(/\/$/, '') + '/');
    if (!page && !existsSync(join(root, target))) failures.add(`${path}: missing ${href}`);
    if (page && link.hash && !page.ids.has(decodeURIComponent(link.hash.slice(1)))) {
      failures.add(`${path}: missing anchor ${href}`);
    }
    checked++;
  }
}

// Use the emitted index and registry together so a new demo or package cannot
// be added to its source manifest and quietly disappear from the public catalogue.
const demoIndex = pages.get('/demos/');
const demoPaths = new Set();
const demoAnchors = new Set();
for (const href of demoIndex?.demoLinks ?? []) {
  const link = new URL(href, origin + base + '/demos/');
  if (link.origin !== origin || !link.pathname.startsWith(base + '/')) {
    failures.add(`/demos/: catalogue entry must link to a local example: ${href}`);
    continue;
  }
  const path = link.pathname.slice(base.length);
  demoPaths.add(path);
  if (link.hash) demoAnchors.add(path + link.hash);
}
if (!demoPaths.size) failures.add('/demos/: no public examples in the catalogue');

const demoRoots = new Set(['/blocks/', '/demos/', '/gallery/', '/showcase/']);
const demoRoute = /^\/(?:blocks|demos|gallery|looks|showcase)\//;
const installed = new Set();
for (const [path, page] of pages) {
  if (demoRoute.test(path) && !demoRoots.has(path) && !demoPaths.has(path)) {
    failures.add(`${path}: public example is missing from /demos/`);
  }
  if (path.startsWith('/gallery/') && !demoRoots.has(path) && page.galleryThemes.length !== 2) {
    failures.add(`${path}: expected an interactive example in both themes`);
  }
  for (const id of page.blockIds) {
    const link = `${path}#${id}`;
    if (!demoAnchors.has(link)) failures.add(`${link}: block example is missing from /demos/`);
  }
  for (const { name, command } of page.installItems) {
    if (!demoPaths.has(path))
      failures.add(`${path}: ${name} is installed outside a catalogued demo`);
    if (!command.endsWith(`${base}/r/${name}.json`)) {
      failures.add(`${path}: installation command does not point to ${base}/r/${name}.json`);
    }
    installed.add(name);
  }
}

const registry = JSON.parse(readFileSync(join(root, 'registry.json'), 'utf8'));
const names = new Set(registry.items.map(({ name }) => name));
for (const name of names) {
  if (!installed.has(name))
    failures.add(`/r/${name}.json: no catalogued demo with an install command`);
  const file = join(root, 'r', `${name}.json`);
  if (!existsSync(file)) {
    failures.add(`/r/${name}.json: missing registry payload`);
    continue;
  }
  const item = JSON.parse(readFileSync(file, 'utf8'));
  if (
    item.name !== name ||
    !item.files?.length ||
    item.files.some(({ content, target }) => !content || !target)
  ) {
    failures.add(`/r/${name}.json: registry payload has missing source or install paths`);
  }
}
for (const name of installed) {
  if (!names.has(name))
    failures.add(`${name}: installation command is absent from the registry index`);
}

console.log(`Checked ${checked} local links in ${pages.size} HTML pages at ${base || '/'}`);
console.log(`Checked ${demoPaths.size} catalogue destinations and ${names.size} registry entries`);
console.log(`Checked ${demoAnchors.size} named example anchors`);
for (const failure of failures) console.error(failure);
if (failures.size) process.exitCode = 1;
