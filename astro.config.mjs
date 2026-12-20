// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

// Kilode News - Astro configuration.
//
// 'site' is your final web address. It is used to build the sitemap and the
// RSS feed. CHANGE THIS ONE LINE to your real domain when you go live, for
// example 'https://kilodenews.com'. Everything else updates itself.
export default defineConfig({
  site: 'https://kilodenews.com',
  // Pages are rendered on Vercel when visitors ask for them, with the latest
  // stories from Contentful, so publishing needs no rebuild. Vercel caches
  // each page for a minute (see src/middleware.js) to keep the site fast.
  output: 'server',
  adapter: vercel({ maxDuration: 300 }),
});
