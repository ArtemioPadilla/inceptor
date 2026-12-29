import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { expect, test } from '@playwright/test';

/**
 * The browser half of #536: one page with a hover that shifts, a focus that
 * shifts, cut text and too much glass, and one page that does the same things
 * the right way.
 */
const shell = (style: string, body: string) =>
  `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Faults</title><style>body{margin:0;font:16px/1.5 sans-serif}a,button{display:inline-block;min-height:44px}
  ${style}</style><main><h1>Faults</h1>${body}</main></html>`;

const faulty = shell(
  `.grow:hover{border:3px solid}
   .wide:focus{padding-inline:40px}
   .fixed{width:120px;height:24px;overflow:hidden;white-space:nowrap}
   .short{width:200px;height:30px;overflow:hidden}
   .glass{backdrop-filter:blur(8px);width:100px;height:60px}`,
  `<p><button class="grow">Grows</button> <span>beside it</span></p>
   <p><a class="wide" href="#x">Widens</a> <span>next to it</span></p>
   <div class="fixed">A label far too long for the box that holds it</div>
   <div class="short">A paragraph whose second and third lines are cut off by the height of its box.</div>
   ${'<div class="glass">g</div>'.repeat(4)}`,
);

const clean = shell(
  `.lift:hover{transform:translateY(-3px);box-shadow:0 4px 8px #0003}
   .lift:hover i{display:inline-block;transform:translateX(4px)}
   .lift:focus-visible{outline:3px solid;transform:scale(1.05)}
   .dots{width:120px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
   .two{width:200px;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
   .titled{width:120px;height:24px;overflow:hidden;white-space:nowrap}
   .scroll{width:120px;overflow:auto;white-space:nowrap}
   .sr{position:absolute;width:1px;height:1px;overflow:hidden;white-space:nowrap}
   .track{width:200px;overflow:hidden;white-space:nowrap}.track>div{transform:translateX(-30px)}
   .tight{overflow:hidden;line-height:1;font-size:40px}
   .hidden-input{position:fixed;width:14px;height:14px;clip-path:inset(50%)}
   .glass{backdrop-filter:blur(8px);width:100px;height:60px}
   .solid{backdrop-filter:blur(0px);width:100px;height:60px}`,
  `<p><button class="lift">Lifts <i>-&gt;</i></button> <span>beside it</span></p>
   <div class="dots">A label far too long for the box that holds it</div>
   <div class="two">A paragraph whose third line and later are cut, with an ellipsis that says so to everyone.</div>
   <div class="titled" title="A label far too long for the box">A label far too long for the box</div>
   <div class="scroll">A label far too long for the box that holds it</div>
   <span class="sr">Only for screen readers, never on screen</span>
   <div class="track"><div>A moving row of words that runs past both edges</div></div>
   <div class="tight">Typography jg</div>
   <p><input class="hidden-input" type="range" aria-label="Volume behind a custom thumb"></p>
   ${'<div class="glass">g</div>'.repeat(3)}${'<div class="solid">s</div>'.repeat(3)}`,
);

interface Row {
  url: string;
  pass?: string;
  findings: { rule: string; message: string }[];
}

test('hover shifts, cut text and too much glass are found, and only where they are', async () => {
  test.setTimeout(90_000);
  const server = createServer((request, response) => {
    response.writeHead(200, { 'Content-Type': 'text/html' });
    response.end(request.url === '/faulty/' ? faulty : clean);
  });
  await new Promise<void>((ready) => server.listen(0, '127.0.0.1', ready));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Expected a TCP address');
  const out = mkdtempSync(join(tmpdir(), 'inceptor-review-faults-'));
  try {
    await promisify(execFile)('node', [
      'scripts/design-review.mjs',
      '--base',
      `http://127.0.0.1:${address.port}`,
      '--pages',
      '/faulty/,/clean/',
      '--themes',
      'light',
      '--viewports',
      '1000x800',
      '--no-motion',
      '--no-narrow',
      '--no-runtime',
      '--out',
      out,
    ]);
    const report: Row[] = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8'));
    const findings = (url: string) =>
      report
        .filter((row) => row.url === url)
        .flatMap((row) => row.findings)
        .filter((f) => /^(hover-|text-clipped|glass-)/.test(f.rule));
    expect(findings('/clean/')).toEqual([]);
    const bad = findings('/faulty/');
    expect(bad.map((f) => f.rule).sort()).toEqual(['glass-budget', 'hover-shift', 'text-clipped']);
    const message = (rule: string) => bad.find((f) => f.rule === rule)?.message;
    expect(message('hover-shift')).toContain('button "Grows" (hover)');
    expect(message('hover-shift')).toContain('a "Widens" (focus)');
    expect(message('text-clipped')).toMatch(/^2 /);
    expect(message('glass-budget')).toContain('4 blurred surfaces');
  } finally {
    server.close();
    rmSync(out, { recursive: true, force: true });
  }
});
