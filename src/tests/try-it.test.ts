import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { emptySessions } from '../../scripts/monday.mjs';

/**
 * Everything can be green and somebody still finds a bug in two minutes. Two ways of
 * looking that no agent can do: without a script, and watching somebody else (#497).
 */
const PAGE = 'docs/runbooks/try-it.md';
const read = (f: string) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
const words = (text: string) => text.replace(/\s+/g, ' ');
const section = (title: string) =>
  words(
    read(PAGE)
      .split(/^## /m)
      .find((s) => s.startsWith(title)) ?? '',
  );

describe('try it without a script', () => {
  const alone = section('Without a script');
  it('has a mission, a clock and three notes', () => {
    expect(alone).toMatch(/mission/i);
    expect(alone).toMatch(/20 to 30 minutes/);
    for (const note of ['What I tried', 'What surprised me', 'What I did not look at'])
      expect(alone).toContain(note);
  });
});

describe('watch somebody use it', () => {
  const watched = section('Watching somebody');
  it('says how many, what to say, what never to say and what to write down', () => {
    expect(watched).toMatch(/three to five people/i);
    for (const part of ['**Say:**', '**Never say:**', '**Write down:**'])
      expect(watched).toContain(part);
  });
  it('keeps no names and no recordings', () => {
    expect(watched).toMatch(/no names/i);
    expect(watched).toMatch(/no recordings/i);
  });
});

describe('what comes out of it', () => {
  it('each finding is an issue, or is dropped with a reason', () => {
    expect(section('What you found')).toMatch(/an issue[^.]*or[^.]*dropped, with the reason/i);
  });

  const log = (...found: string[]) =>
    ['## Sessions', '', '| Date | How | Mission | Found |', '| --- | --- | --- | --- |']
      .concat(found.map((f, i) => `| 2027-01-0${i + 1} | alone | Send a message | ${f} |`))
      .join('\n');

  it.each([
    ['no sessions yet', [], 0],
    ['two empty ones', ['nothing', 'nothing'], 2],
    ['three empty ones', ['#5', 'nothing', 'Nothing', 'nothing'], 3],
    ['the last one found something', ['nothing', 'nothing', 'nothing', '#9'], 0],
    ['one found something that was dropped', ['nothing', 'dropped: known, #3', 'nothing'], 1],
    ['written in other ways', ['`nothing`', 'Nothing.', 'nothing new'], 3],
    ['nothing new is not nothing when there is an issue', ['nothing new, only #5'], 0],
  ])('counts the empty sessions at the end: %s', (_, found, n) => {
    expect(emptySessions(log(...found))).toBe(n);
  });

  it('counts from the newest date, wherever it is', () => {
    const upsideDown = `## Sessions

| Date | How | Mission | Found |
| --- | --- | --- | --- |
| 2027-03-01 | alone | Pay | #9 |
| 2027-02-01 | alone | a \\| b | nothing |
| 2027-01-01 | alone | Search | nothing |
`;
    expect(emptySessions(upsideDown)).toBe(0);
    expect(emptySessions(upsideDown.replace('#9', 'nothing'))).toBe(3);
  });

  it('the page of this repository can be read', () => {
    expect(section('Sessions')).toMatch(/\| Date \| How \| Mission \| Found \|/);
    expect(emptySessions(read(PAGE))).toBeLessThan(3);
  });

  it('Monday says when three found nothing, and is quiet otherwise', () => {
    const dir = mkdtempSync(join(tmpdir(), 'sessions-'));
    const run = (...found: string[]) => {
      execFileSync('mkdir', ['-p', join(dir, 'docs/runbooks')]);
      writeFileSync(join(dir, PAGE), log(...found));
      writeFileSync(join(dir, 'now.md'), '## Now\n\n**Goal:** One.\n');
      return spawnSync('node', [resolve('scripts/monday.mjs'), '--file', 'now.md'], {
        cwd: dir,
        encoding: 'utf8',
      }).stdout;
    };
    expect(run('nothing', 'nothing', 'nothing')).toMatch(/found nothing[^]*try-it\.md/i);
    expect(run('nothing', 'nothing')).not.toMatch(/try-it\.md/);
    rmSync(dir, { recursive: true, force: true });
  });
});

describe('it is offered where it is needed', () => {
  it('by the list before merging, for a release that matters and not for every PR', () => {
    const merge = words(read('.claude/checklists/before-merge.md'));
    expect(merge).toContain(PAGE);
    expect(merge).toMatch(/release that matters/);
  });

  describe('a generated project', () => {
    let dir = '';
    beforeAll(() => {
      dir = mkdtempSync(join(tmpdir(), 'try-it-'));
      execFileSync('node', ['scripts/init.mjs', '--name', 'Probe', '--out', join(dir, 'app')], {
        stdio: 'pipe',
      });
    });
    afterAll(() => rmSync(dir, { recursive: true, force: true }));

    it('gets the page with no sessions of ours, and nothing that it does not have', () => {
      const page = read(join(dir, 'app', PAGE));
      expect(page).toMatch(/## Without a script/);
      expect(page).not.toMatch(/^\| \d{4}-/m);
      const paths = [...page.matchAll(/`((?:\.?[\w-]+\/)+[\w.-]+\.\w+)`/g)].map((m) => m[1]!);
      expect(paths.filter((p) => !existsSync(join(dir, 'app', p)))).toEqual([]);
      expect(page).not.toMatch(/npm run monday/);
    });
  });
});
