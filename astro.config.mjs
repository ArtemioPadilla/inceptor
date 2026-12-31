import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import { unified } from '@astrojs/markdown-remark';
import { AstroPWAIntegration as AstroPWA } from '@vite-pwa/astro';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
// Single-sourced canonical origin — see site.config.mjs for the rationale.
// astro.config.mjs cannot import site-meta.ts directly because it runs in
// Node before Vite starts (import.meta.env is unavailable here).
import { rehypeSiteLinks } from './scripts/rehype-site-links.mjs';
import { SITE_ORIGIN } from './site.config.mjs';

// Subpath the site is served under. GitHub *project* pages live at
// `<domain>/<repo>/`, so the Pages build sets ASTRO_BASE=/inceptor
// (see .github/workflows/deploy.yml). Local dev + root deploys leave it unset →
// base '/'. The trailing slash is normalized by Astro.
const BASE = process.env.ASTRO_BASE || '/';
// Public-asset prefix that respects BASE (BASE already ends without a trailing
// slash unless it's '/'). Used for the PWA manifest icon paths below.
const asset = (p) => `${BASE.replace(/\/$/, '')}/${p.replace(/^\//, '')}`;

export default defineConfig({
  // Production origin — single-sourced from site.config.mjs.
  // artemiop.com is the custom domain configured on the GitHub Pages account;
  // this project repo is served at https://artemiop.com/inceptor/.
  site: SITE_ORIGIN,
  base: BASE,
  // Our plugin is a rehype one, so Markdown stays on the unified pipeline.
  markdown: { processor: unified({ rehypePlugins: [[rehypeSiteLinks, { base: BASE }]] }) },
  // Astro 7 would drop the space between inline elements on separate lines.
  compressHTML: true,
  // i18n routing — English at root (no prefix), Spanish under /es/.
  // `prefixDefaultLocale: false` keeps existing English URLs unchanged.
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: {
      prefixDefaultLocale: false,
      redirectToDefaultLocale: false,
    },
  },
  // 301 redirects from the old top-level demo routes to their new /demos/*
  // locations. Targets are base-prefixed via asset() — Astro does NOT add the
  // base to redirect targets automatically, so without this they'd 404 on a
  // subpath deploy. Old URLs survive; visual baselines re-anchor automatically.
  redirects: {
    '/dashboard': asset('demos/dashboard'),
    '/data': asset('demos/data'),
    '/data/large': asset('demos/data/large'),
    '/showcase': asset('gallery'),
    '/docs/decisions/0003-starlight-for-docs': asset('docs/decisions/0010-starlight-for-docs'),
    '/blog/2026-11-design-round-buro-del-pueblo': asset('blog/2026-11-design-round'),
  },
  integrations: [
    // MDX for the /docs/* content collection — lets pages embed React components
    mdx(),
    sitemap({
      // Don't bloat the sitemap with test artifacts or generated content
      filter: (page) => !page.includes('/_') && !page.includes('/404') && !page.endsWith('.json'),
    }),
    react(),
    AstroPWA({
      registerType: 'autoUpdate',
      strategies: 'generateSW',
      // globPatterns below already precaches the icons, once each.
      includeManifestIcons: false,
      manifest: {
        name: 'inceptor',
        short_name: 'Inceptor Template',
        description:
          'Astro + React + shadcn + TanStack + Tremor Raw + Motion + PWA — Inceptor scaffold',
        theme_color: '#10b981',
        background_color: '#0a0a0a',
        display: 'standalone',
        start_url: BASE,
        scope: BASE,
        icons: [
          { src: asset('icons/pwa-192.png'), sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: asset('icons/pwa-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: asset('icons/pwa-maskable-512.png'),
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
          { src: asset('icons/logo-source.svg'), sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      generateSW: {
        // Precache all static assets produced by the Astro build
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webp,woff2}'],
        // three.js is 480 kB that only the WebGL hero uses: not for every visitor
        // (cached below once used; size limit in performance-budgets.json).
        globIgnores: ['looks/*/*.html', '_astro/three.*.js'],
        // Many pages, not one app: an address that is not stored goes to the network,
        // and to the 404 page if it does not exist. A fallback to the home page hid
        // every address with a query, and the demos under `looks/`.
        navigateFallback: null,
        // The pages read their own query: the stored page serves whatever it says.
        ignoreURLParametersMatching: [/.*/],
        runtimeCaching: [
          {
            // The name carries a content hash, so a cached copy never goes stale.
            urlPattern: /\/_astro\/three\.[^/]+\.js$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'three',
              expiration: { maxEntries: 4 },
              // A hashed file is the same file for every request that asks for it.
              matchOptions: { ignoreVary: true },
            },
          },
          {
            // GitHub REST API — stale-while-revalidate so the dashboard works offline
            urlPattern: /^https:\/\/api\.github\.com\/.*$/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'github-api',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60, // 1 hour
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      experimental: {
        // Ensures that directory URLs (e.g. /showcase/) are handled correctly
        // by the SW without 404-ing on trailing-slash variants
        directoryAndTrailingSlashHandler: true,
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    // The browsers Tailwind v4 supports. Without a target, the CSS loses the
    // prefixes Safari 17 and older need, and the glass header its blur.
    build: { cssTarget: ['chrome111', 'edge111', 'firefox128', 'safari16.4', 'ios16.4'] },
  },
  output: 'static',
});
