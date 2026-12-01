# Recipe: writes require a connection

For a project that saves data to a server. The template already handles being
offline for **reading**: the PWA cache, `$online` + `OfflineBanner`, and
persisted TanStack Query. This recipe decides what a **Save** button does
with no network: it says so, before anything is sent, and nothing pretends to
have saved. Distilled from **JustSplit**, which records money and could not
afford a write that only looked saved.

The kit is opt-in. Nothing in the template imports it, so it costs nothing
until you do:

| File | What it gives you |
|---|---|
| `src/lib/offline-write.ts` | `isOffline()`, `assertOnline()`, `OfflineWriteError`, `refuseIfOffline(event)`, `writeErrorMessage(error, fallback)`, `OFFLINE_WRITE_MESSAGE` |
| `src/lib/use-can-write.ts` | `useCanWrite()` (hydration-safe; follows `online`/`offline` events), `useSharedWrite(pageWrite)` |
| `src/tests/offline-helpers.ts` | `setOnLine`, `restoreOnLine`, `expectBlocked`, `expectWritable`, `visibleNotices` |

## When to use it, and when not

Use it when a write that silently waits, or fails late, would mislead someone:
money, bookings, messages, anything a person acts on as if it happened.

Don't use it if your product genuinely needs offline writes (field data
collection, a notes app). Those need a real write queue with conflict
resolution and visible "pending" state, which is a different design. Don't half
do it either: an optimistic UI with no queue is the worst of both.

## The rule

- **Offline** means `navigator.onLine === false` and nothing else. `true` only
  means "some network", so it proves nothing and never blocks. A missing value
  (SSR, an embed) counts as online.
- This is a UX and integrity guard, **not authorization**. The server stays
  the authority.
- There is **no offline write queue**. Reads keep working from the cache.

## 1. Data layer: refuse before any network call

`assertOnline()` is the first statement of every function that writes:

```ts
import { assertOnline } from '@/lib/offline-write';

export async function createExpense(input: NewExpense) {
  assertOnline(); // throws OfflineWriteError before any read, upload or RPC
  return api.post('/expenses', input);
}
```

**TanStack Query:** by default a mutation started offline is *paused*. Its
`mutationFn` never runs, so the guard never fires, and the mutation *resumes*
on reconnect. That is a silent queue. Opt out where you adopt this rule, either
per mutation or for the whole client:

```ts
useMutation({ mutationFn: createExpense, networkMode: 'always' });
// or in your QueryClient: defaultOptions: { mutations: { networkMode: 'always' } }
```

Queries keep the default, so reads still pause offline and come from the cache.

## 2. UI: block the control and say why

```tsx
import { OFFLINE_WRITE_MESSAGE, refuseIfOffline, writeErrorMessage } from '@/lib/offline-write';
import { useCanWrite, type WriteState } from '@/lib/use-can-write';

/** The visible explanation a blocked control points at. Copy this into your project. */
export function OfflineWriteNotice({ write }: { write: WriteState }) {
  if (write.canWrite) return null;
  return (
    <p id={write.noticeId} data-offline-notice="" className="rounded-md border border-border bg-muted px-3 py-2 text-sm">
      {OFFLINE_WRITE_MESSAGE}
    </p>
  );
}

export function ExpenseForm() {
  const write = useCanWrite();
  const save = useMutation({ mutationFn: createExpense, networkMode: 'always' });
  return (
    <form
      onSubmit={(event) => {
        if (refuseIfOffline(event)) return; // live check, not the render's snapshot
        save.mutate(values, { onError: (e) => setError(writeErrorMessage(e, 'Could not save.')) });
      }}
    >
      {/* … fields … */}
      <Button type="submit" {...write.blocked}>Save</Button>
      <OfflineWriteNotice write={write} />
    </form>
  );
}
```

Why it's built this way:

- `write.blocked` is `aria-disabled` + `aria-describedby`, **never a bare
  `disabled`**. A disabled button leaves the tab order and hides its reason from
  a screen reader. This one stays focusable and is announced as unavailable,
  with the sentence as its description.
- The notice has **no live-region role** on purpose. `OfflineBanner` already
  announces the change of state; one more announcement per form would be noise.
- `writeErrorMessage` maps the offline error to the one shared sentence and
  everything else to your own copy, never the raw error (adapter messages are
  database text).
- A section with many write controls calls `useCanWrite()` once, renders one
  notice, and passes the `WriteState` down. A component that may or may not be
  given one uses `useSharedWrite(pageWrite)`.

## 3. Tests

```tsx
import { setOnLine, restoreOnLine, expectBlocked, expectWritable } from '@/tests/offline-helpers';

afterEach(() => restoreOnLine());

it('blocks Save while offline and explains why', () => {
  render(<ExpenseForm />);
  setOnLine(false);
  expectBlocked(screen.getByRole('button', { name: 'Save' }));
  setOnLine(true);
  expectWritable(screen.getByRole('button', { name: 'Save' }));
});
```

## 4. A tripwire, so a new write can't forget the rule

The rule only holds if no write path is missed, including ones added next year.
JustSplit enforces it with a source scan that fails `npm run test`. Adapt the
paths and the write primitives to your data layer:

```ts
// src/tests/offline-write-coverage.test.ts
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const SRC = join(process.cwd(), 'src');
const walk = (dir: string, out: string[] = []): string[] => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path)) out.push(path);
  }
  return out;
};

// TODO(project): the calls that change something on the server in YOUR data layer.
const WRITE_PRIMITIVE = /\b(api\.(post|put|patch|delete)|\.insert|\.upsert|\.update|\.delete|\.upload)\(/;
// TODO(project): where writers live, and files that implement primitives or only touch this device.
const DATA_LAYER = walk(join(SRC, 'lib/data'));
const NOT_SERVER_WRITERS: Record<string, string> = { 'lib/data/client.ts': 'the HTTP client itself' };

/** Every top-level function, including `const f = async () => {}` (arrow writers slip past regexes). */
function functions(file: string) {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const found: { name: string; body: string }[] = [];
  source.forEachChild((node) => {
    if (ts.isFunctionDeclaration(node) && node.body && node.name) found.push({ name: node.name.text, body: node.body.getText(source) });
    if (ts.isVariableStatement(node))
      for (const d of node.declarationList.declarations)
        if (d.initializer && ts.isIdentifier(d.name) && (ts.isArrowFunction(d.initializer) || ts.isFunctionExpression(d.initializer)))
          found.push({ name: d.name.text, body: d.initializer.body.getText(source) });
  });
  return found;
}
const GUARDED_FIRST = /^\{\s*(\/\/[^\n]*\n\s*)*assertOnline\(\);/;

describe('offline write coverage', () => {
  it.each(DATA_LAYER.filter((f) => !(relative(SRC, f) in NOT_SERVER_WRITERS)).map((f) => [relative(SRC, f), f]))(
    '%s: every function that writes calls assertOnline() first',
    (_name, file) => {
      const unguarded = functions(file).filter((fn) => WRITE_PRIMITIVE.test(fn.body) && !GUARDED_FIRST.test(fn.body));
      expect(unguarded.map((fn) => fn.name)).toEqual([]);
    },
  );

  it('every component that mutates reads the connection', () => {
    const offenders = walk(join(SRC, 'components'))
      .filter((f) => /\buseMutation\(|use[A-Z]\w*Mutation\(/.test(readFileSync(f, 'utf8')))
      .filter((f) => !/\buseCanWrite\b|\bWriteState\b/.test(readFileSync(f, 'utf8')))
      .map((f) => relative(SRC, f));
    expect(offenders).toEqual([]);
  });
});
```

Add self-tests, as JustSplit does: "the scan finds the writers it should" with
a list of known writers, and a synthetic source with arrow, expression-bodied
and late-guarded writers that must all be reported. Without them, a scan that
silently matches nothing passes forever.

## Deliberately not blocked

Sign in, sign up and sign out, password-reset email, and "reset this device"
(clearing local data). Leaving the app or getting into it must never depend on
this rule.
