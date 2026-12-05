#!/usr/bin/env node
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import {
  mkdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  statSync,
  writeFileSync,
  appendFileSync,
} from 'node:fs';
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const source = dirname(fileURLToPath(import.meta.url));
const token = () => randomBytes(32).toString('hex');
const validId = (id) => typeof id === 'string' && /^[a-z0-9][a-z0-9-]{0,63}$/.test(id);
const label = (value) =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= 500;
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const base = (root) => join(root, '.inceptor', 'design-companion');
const readEvents = (dir) =>
  readFileSync(join(dir, 'events.jsonl'), 'utf8')
    .trim()
    .split('\n')
    .filter(Boolean)
    .map(JSON.parse);

export function readScreen(root, manifest) {
  const input = readJson(manifest);
  if (
    !validId(input?.id) ||
    !label(input.question) ||
    !Array.isArray(input.options) ||
    input.options.length > 3
  )
    throw new Error('Expected a screen ID, question and up to three options');
  const allowed = input.options.length
    ? realpathSync(join(root, 'docs', 'design', 'sketches'))
    : null;
  const ids = new Set();
  const options = input.options.map((option) => {
    const { id, title, file } = option ?? {};
    if (
      !validId(id) ||
      ids.has(id) ||
      !label(title) ||
      typeof file !== 'string' ||
      extname(file) !== '.html'
    )
      throw new Error('Each option needs a unique ID, title and HTML file');
    const path = realpathSync(resolve(dirname(manifest), file));
    const fromSketches = relative(allowed, path);
    const stats = statSync(path);
    if (
      fromSketches === '..' ||
      fromSketches.startsWith('..' + sep) ||
      isAbsolute(fromSketches) ||
      !stats.isFile() ||
      stats.size > 1024 * 1024
    )
      throw new Error('Sketches must be HTML files under docs/design/sketches, up to 1 MiB each');
    ids.add(id);
    return { id, title, html: readFileSync(path, 'utf8') };
  });
  return { id: input.id, question: input.question, options };
}

export function startSession(root, { idleMs = 60 * 60 * 1000 } = {}) {
  const id = randomBytes(12).toString('hex');
  const dir = join(base(root), id);
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const key = token();
  const cookie = `inceptor_${id}`;
  const frame = readFileSync(join(source, 'design-companion.html'));
  const client = readFileSync(join(source, 'design-companion-client.mjs'));
  const screenPath = join(dir, 'screen.json');
  let screen = {
    id: 'waiting',
    revision: 'waiting',
    question: 'Waiting for a design comparison',
    options: [],
  };
  let selected = null;
  let timer;
  let origin;
  function close() {
    clearTimeout(timer);
    server.close();
    server.closeAllConnections();
  }
  function activity() {
    clearTimeout(timer);
    timer = setTimeout(close, idleMs);
    timer.unref();
  }
  function matches(value) {
    return (
      /^[a-f0-9]{64}$/.test(value ?? '') && timingSafeEqual(Buffer.from(value), Buffer.from(key))
    );
  }
  const server = createServer(async (req, res) => {
    function send(status, body = '', type = 'text/plain; charset=utf-8', headers = {}) {
      res.writeHead(status, {
        'Content-Type': type,
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer',
        'X-Content-Type-Options': 'nosniff',
        ...headers,
      });
      res.end(body);
    }
    if (!origin || req.headers.host !== new URL(origin).host) return send(403);
    if (!req.url?.startsWith('/') || req.url.startsWith('//')) return send(400);
    const url = new URL(origin + req.url);
    if (req.method === 'GET' && url.pathname === '/' && matches(url.searchParams.get('key'))) {
      return send(303, '', undefined, {
        Location: '/',
        'Set-Cookie': `${cookie}=${key}; HttpOnly; SameSite=Strict; Path=/`,
      });
    }
    const credential = req.headers.cookie
      ?.split(/;\s*/)
      .find((entry) => entry.startsWith(cookie + '='))
      ?.slice(cookie.length + 1);
    if (!matches(credential)) return send(401, 'Open the private session link printed by the CLI.');
    if (req.method === 'GET' && url.pathname === '/')
      return send(200, frame, 'text/html; charset=utf-8', {
        'Content-Security-Policy':
          "default-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
      });
    if (req.method === 'GET' && url.pathname === '/client.mjs')
      return send(200, client, 'text/javascript; charset=utf-8');

    try {
      if (req.method === 'POST' && url.pathname === '/selection') {
        if (req.headers.origin !== origin || req.headers['content-type'] !== 'application/json')
          return send(403);
        let body = '';
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 2048) return send(413);
        }
        let choice;
        try {
          choice = JSON.parse(body);
        } catch {
          return send(400);
        }
        // Read the published revision after receiving the body, so stale requests
        // cannot be accepted during a slow upload.
        refresh();
        if (choice?.screenId !== screen.id || choice.revision !== screen.revision) return send(409);
        if (!screen.options.some((option) => option.id === choice.optionId)) return send(400);
        appendFileSync(
          join(dir, 'events.jsonl'),
          JSON.stringify({
            screenId: screen.id,
            revision: screen.revision,
            optionId: choice.optionId,
            date: new Date().toISOString(),
          }) + '\n',
        );
        selected = choice.optionId;
        activity();
        return send(204);
      }
      if (req.method !== 'GET') return send(405);
      refresh();
      if (url.pathname === '/screen') {
        const { id: screenId, revision, question, options } = screen;
        return send(
          200,
          JSON.stringify({
            id: screenId,
            revision,
            question,
            selected,
            options: options.map(({ id, title }) => ({ id, title })),
          }),
          'application/json; charset=utf-8',
        );
      }
      if (
        url.pathname.startsWith('/sketch/') &&
        url.searchParams.get('revision') === screen.revision
      ) {
        const option = screen.options.find(({ id }) => url.pathname === '/sketch/' + id);
        if (option)
          return send(200, option.html, 'text/html; charset=utf-8', {
            'Content-Security-Policy':
              "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'; frame-ancestors 'self'",
          });
      }
      return send(404);
    } catch (error) {
      console.error(error.message);
      return send(500, 'The companion could not read or update the session.');
    }
  });
  function refresh() {
    let latest;
    try {
      latest = readJson(screenPath);
    } catch (error) {
      if (error.code === 'ENOENT') return;
      throw error;
    }
    if (latest.revision !== screen.revision) {
      screen = latest;
      selected = null;
      activity();
    }
  }
  writeFileSync(join(dir, 'events.jsonl'), '', { mode: 0o600 });
  return new Promise((ready, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', () => {
      origin = `http://127.0.0.1:${server.address().port}`;
      const publicationWatcher = setInterval(() => {
        try {
          refresh();
        } catch (error) {
          console.error(error.message);
        }
      }, 1000);
      publicationWatcher.unref();
      server.once('close', () => clearInterval(publicationWatcher));
      activity();
      ready({ id, url: `${origin}/?key=${key}`, close });
    });
  });
}

function sessionDir(root, id) {
  if (!/^[a-f0-9]{24}$/.test(id ?? '')) throw new Error('Expected a session ID from start');
  return join(base(root), id);
}

export function publishScreen(root, session, manifest) {
  const screen = { ...readScreen(root, manifest), revision: token() };
  const dir = sessionDir(root, session);
  const temporary = join(dir, screen.revision + '.tmp');
  writeFileSync(temporary, JSON.stringify(screen), { flag: 'wx', mode: 0o600 });
  renameSync(temporary, join(dir, 'screen.json'));
  return { id: screen.id, revision: screen.revision };
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  const { values } = parseArgs({
    args,
    options: { session: { type: 'string' }, screen: { type: 'string' } },
  });
  const root = process.cwd();
  if (command === 'start' && !args.length) {
    const { id, url, close } = await startSession(root);
    console.log(JSON.stringify({ id, url }));
    process.once('SIGINT', close);
    process.once('SIGTERM', close);
  } else if (command === 'publish' && values.screen) {
    console.log(JSON.stringify(publishScreen(root, values.session, resolve(values.screen))));
  } else if (command === 'events' && !values.screen) {
    for (const event of readEvents(sessionDir(root, values.session)))
      console.log(JSON.stringify(event));
  } else {
    throw new Error(
      'Usage: design:companion -- start | publish --session ID --screen FILE | events --session ID',
    );
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
