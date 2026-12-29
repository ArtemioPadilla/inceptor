// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { classTokens, cssClasses } from '../../scripts/lib/unresolved-classes.mjs';

/**
 * A class name that produces no CSS looks like styling and does nothing (the
 * blog's `prose`, with no typography plugin). `npm run check` compares the
 * class names written in src/ with the selectors of the built CSS.
 */
const names = (file: string, text: string) => classTokens(file, text).map((t) => t.name);

describe('reading the class names a file writes', () => {
  it('JSX attributes, cn() and cva(), not their conditions or defaults', () => {
    const tsx = `
      const tone = { info: 'tone-info', warn: 'tone-warn' };
      const v = cva('base', {
        variants: { size: { sm: 'h-8' } },
        compoundVariants: [{ size: 'sm', class: 'compound' }],
        defaultVariants: { size: 'sm' },
      });
      export const A = ({ on, kind, className }) => (
        <div className={cn('a b', on && 'c', kind === 'primary' ? 'd' : 'e', { f: on }, tone[kind], className)}>
          <i className="g" /><i className={v({ size: 'sm' })} />
        </div>
      );`;
    expect(names('a.tsx', tsx).sort()).toEqual(
      [
        'a',
        'b',
        'base',
        'c',
        'compound',
        'd',
        'e',
        'f',
        'g',
        'h-8',
        'tone-info',
        'tone-warn',
      ].sort(),
    );
  });

  it('a class assembled from a value is not read as a whole class', () => {
    expect(names('a.tsx', '<i className={`x bg-${c} ${on ? "y" : ""} z`} />').sort()).toEqual([
      'x',
      'y',
      'z',
    ]);
    expect(names('a.tsx', "<i className={'col-' + n + ' w'} />")).toEqual(['w']);
  });

  it('Astro templates: class, class:list and frontmatter constants, not scripts or styles', () => {
    const astro = [
      '---',
      "const card = 'card-x';",
      'const snippet = \'<div class="in-a-snippet">\';',
      '---',
      '<!-- <p class="commented"> -->',
      '<div class="a b" />',
      "<p class:list={[card, { 'is-on': on }, open && 'c']} />",
      '<script>el.innerHTML = `<p class="in-script">`;</script>',
      '<style>.d { color: red }</style>',
    ].join('\n');
    expect(names('a.astro', astro).sort()).toEqual(['a', 'b', 'c', 'card-x', 'is-on']);
  });

  it('Markdown: raw HTML counts, code examples do not', () => {
    const md = '<div class="kept">\n\n```html\n<p class="example">\n```\n`class="inline"`';
    expect(names('a.mdx', md)).toEqual(['kept']);
  });

  it('CSS selectors, escaped as Tailwind writes them', () => {
    const css =
      '.a{margin:1.5rem}.dark\\:b:where(.dark,.dark *){x:y}.w-1\\/2{}.\\32 xl\\:flex{}' +
      '@media (min-width:40.5rem){.\\[\\&\\]\\:c\\{{d:url(e.png)}}';
    expect([...cssClasses(css)].sort()).toEqual(
      ['2xl:flex', '[&]:c{', 'a', 'dark', 'dark:b', 'w-1/2'].sort(),
    );
  });
});

describe('the check', () => {
  let root: string;
  afterEach(() => rmSync(root, { recursive: true, force: true }));
  const put = (rel: string, text: string) => {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  };
  const project = (page: string, allow?: Record<string, string>) => {
    root = mkdtempSync(join(tmpdir(), 'classes-'));
    put('src/pages/index.astro', page);
    put('dist/_astro/a.css', '.max-w-none{max-width:none}');
    put('dist/index.html', '<style>.inlined{color:red}</style>');
    if (allow) put('unresolved-classes.json', JSON.stringify({ allow }));
  };
  const run = () =>
    spawnSync(process.execPath, [resolve('scripts/check-classes.mjs')], {
      cwd: root,
      encoding: 'utf8',
    });

  it('fails on a class that produces no CSS, naming the file and line', () => {
    project('<main>\n<article class="prose max-w-none inlined">x</article></main>');
    const res = run();
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('src/pages/index.astro:2');
    expect(res.stderr).toContain('prose');
    expect(res.stderr).not.toContain('max-w-none ');
  });

  it('passes with a reason for the class, and not with an empty one', () => {
    project('<article class="hook group/card glass-bar">x</article>', { hook: 'read by a script' });
    expect(run().status).toBe(0);
    put('unresolved-classes.json', JSON.stringify({ allow: { hook: ' ' } }));
    const res = run();
    expect(res.status).toBe(2);
    expect(res.stderr).toContain('reason');
  });

  it('says when an allowance is no longer needed', () => {
    project('<i class="max-w-none" />', { gone: 'removed since' });
    const res = run();
    expect(res.status).toBe(0);
    expect(res.stdout).toContain('gone');
  });

  it('says so and fails without a build', () => {
    project('<i class="max-w-none" />');
    rmSync(join(root, 'dist'), { recursive: true });
    const res = run();
    expect(res.status).toBe(2);
    expect(res.stderr).toContain('npm run build');
  });

  it('runs in npm run check, after the build', () => {
    root = mkdtempSync(join(tmpdir(), 'classes-'));
    const { scripts } = JSON.parse(readFileSync('package.json', 'utf8')) as {
      scripts: Record<string, string>;
    };
    expect(scripts['check:classes']).toBe('node scripts/check-classes.mjs');
    expect(scripts.check).toMatch(/--serial build .*check:classes/);
  });
});
