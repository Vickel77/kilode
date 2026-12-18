// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

// Kilode News - Astro configuration.
//
// 'site' is your final web address. It is used to build the sitemap and the
// RSS feed. CHANGE THIS ONE LINE to your real domain when you go live, for
// example 'https://kilodenews.com'. Everything else updates itself.
export default defineConfig({
  site: 'https://kilodenews.com',
  // Every page is still built as a static file. The Vercel adapter adds the one
  // exception: the back office at /admin, which runs as a server function.
  adapter: vercel({ maxDuration: 300 }),
  integrations: [
    // Generates /sitemap-index.xml automatically at every build, listing every
    // page so search engines can find them. No effort needed from you.
    sitemap(),
  ],
});
