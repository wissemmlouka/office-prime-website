import { defineConfig } from 'astro/config';
// Sur Cloudflare Pages, l'adresse se déduit de la publication : https://<numéro>.<projet>.pages.dev
const cf = process.env.CF_PAGES_URL?.replace(/^https:\/\/[^.]+\.(?=[^.]+\.pages\.dev)/, 'https://');
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || cf || 'https://officeprime.tn',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  output: 'static',
  build: { inlineStylesheets: 'always' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
});
