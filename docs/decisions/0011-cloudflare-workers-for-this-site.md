# 0011 — Publish this site on Cloudflare Workers too

## Status

`Accepted`

Date: 2026-12-31 (#570)

## Context

The site is served from a path under another site. The maintainer wants it at
`inceptor.cybere.co`; that zone is in Cloudflare. Cloudflare's Pages docs say to
start new static sites with Workers.

## Decision

Publish the same commits to Cloudflare Workers static assets, from GitHub
Actions so that it still waits for CI, and keep GitHub Pages until the new
address has been checked. Generated projects keep GitHub Pages only.

Rejected:


- **GitHub Pages with a custom domain:** no new account or token, but the old
  address changes the moment it is set, with no time to check the new one.
- **Cloudflare Pages:** Cloudflare points new sites to Workers.
- **Cloudflare's own builds from the repository:** no token in GitHub, but they
  publish on every push, whether CI passed or not.

## Consequences

A token that can publish Workers lives in the secrets of an environment that only
`main` can use. Two copies of
the site exist until the cut-over, each naming itself as the canonical one.
