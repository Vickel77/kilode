// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import backOffice from './backoffice/integration.js';

// Kilode News - Astro configuration.
//
// 'site' is your final web address. It is used to build the sitemap and the
// RSS feed. CHANGE THIS ONE LINE to your real domain when you go live, for
// example 'https://kilodenews.com'. Everything else updates itself.
export default defineConfig({
  site: 'https://kilodenews.com',
  integrations: [
    // Generates /sitemap-index.xml automatically at every build, listing every
    // page so search engines can find them. No effort needed from you.
    sitemap(),
    // The upload page at /admin. Exists only in `npm run dev`, never in a build.
    backOffice(),
  ],
});
