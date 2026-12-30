#!/usr/bin/env node
/**
 * After a deploy, asks the published site for its home page and a few other routes (#553).
 * `deploy.yml` runs it. It fails if one does not answer 200, or if the home page does not
 * carry the commit just deployed; `ci-alert.yml` then opens or updates its issue. A site that
 * takes a while to update is asked again for a few minutes.
 *
 *   SITE_URL=https://… BUILD_SHA=<whole sha> [ROUTES='/docs/ /llms.txt'] node scripts/check-published.mjs
 *
 * MINUTES and WAIT_SECONDS change how long it insists and how often.
 */
const { SITE_URL, BUILD_SHA, ROUTES = '', MINUTES = '5', WAIT_SECONDS = '15' } = process.env;
/** For one answer. */
const LIMIT_MS = 10_000;

function stop(message) {
  console.error(message);
  process.exit(1);
}
if (!SITE_URL) stop('There is no published address (SITE_URL), so nothing was checked.');
if (!BUILD_SHA) stop('There is no commit to look for (BUILD_SHA), so nothing was checked.');

const base = SITE_URL.endsWith('/') ? SITE_URL : `${SITE_URL}/`;
const home = base;
const addresses = [
  home,
  ...ROUTES.split(/\s+/)
    .filter(Boolean)
    .map((route) => new URL(route.replace(/^\/+/, ''), base).href),
];

/** What is wrong with one address now, or null. A new query each time gets past the cache. */
async function problem(address, round) {
  const url = new URL(address);
  url.searchParams.set('deployed', `${BUILD_SHA.slice(0, 12)}-${round}`);
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(LIMIT_MS) });
    const body = await res.text();
    if (res.status !== 200) return `${address} answered ${res.status}`;
    if (address === home && !body.includes(BUILD_SHA))
      return `${address} does not carry the commit ${BUILD_SHA}`;
    return null;
  } catch (err) {
    return `${address} did not answer: ${err.cause?.message ?? err.message}`;
  }
}

const until = Date.now() + Number(MINUTES) * 60_000;
const wait = Number(WAIT_SECONDS) * 1000;
for (let round = 1; ; round++) {
  const wrong = (await Promise.all(addresses.map((a) => problem(a, round)))).filter(Boolean);
  if (wrong.length === 0) break;
  if (Date.now() + wait > until)
    stop(
      [
        `The published site is not right after ${round} tries:`,
        ...wrong.map((w) => `- ${w}`),
        'To go back to an earlier version: docs/runbooks/rollback.md',
      ].join('\n'),
    );
  await new Promise((next) => setTimeout(next, wait));
}
console.log(
  `${addresses.length} addresses under ${base} answer, and the site carries ${BUILD_SHA}.`,
);
