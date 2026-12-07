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
console.log(`Checked ${checked} local links in ${pages.size} HTML pages at ${base || '/'}`);
for (const failure of failures) console.error(failure);
if (failures.size) process.exitCode = 1;
