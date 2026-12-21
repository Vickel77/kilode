// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import vercel from '@astrojs/vercel';
import { fetchRawEntries } from './src/lib/contentful-api.js';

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
  vite: {
    plugins: [backupCopy()],
    ssr: {
      // Bundle these into the site's own code. Contentful's rich-text packages
      // ship modern-syntax files that are not labelled as such, and the
      // Node.js on Vercel refuses to load them directly ("Cannot use import
      // statement outside a module"), which broke every page.
      noExternal: ['@contentful/rich-text-html-renderer', '@contentful/rich-text-types', 'contentful-resolve-response'],
    },
  },
});

// During a build, saves a copy of the published stories inside the deployment.
// The live site shows it only if Contentful cannot be reached when a page is
// made, so a Contentful problem never takes the site down. Published content
// only; no keys are stored.
function backupCopy() {
  const ID = 'virtual:kilode-backup';
  let isBuild = false;
  return {
    name: 'kilode-backup',
    configResolved(config) {
      isBuild = config.command === 'build';
    },
    resolveId(id) {
      if (id === ID) return '\0' + ID;
    },
    async load(id) {
      if (id !== '\0' + ID) return;
      if (!isBuild) return 'export default null;';
      const env = { ...loadEnv('production', process.cwd(), 'CONTENTFUL_'), ...process.env };
      const preview = env.CONTENTFUL_PREVIEW === 'true' && Boolean(env.CONTENTFUL_PREVIEW_TOKEN);
      const token = preview ? env.CONTENTFUL_PREVIEW_TOKEN : env.CONTENTFUL_DELIVERY_TOKEN;
      if (!env.CONTENTFUL_SPACE_ID || !token) {
        console.warn('[content] No Contentful keys during the build, so no backup copy was saved.');
        return 'export default null;';
      }
      try {
        const raw = await fetchRawEntries({
          space: env.CONTENTFUL_SPACE_ID,
          environment: env.CONTENTFUL_ENVIRONMENT || 'master',
          token,
          preview,
          contentType: env.CONTENTFUL_CONTENT_TYPE || 'article',
        });
        console.info(`[content] Backup copy saved: ${raw.items.length} stories.`);
        return `export default ${JSON.stringify({ ...raw, savedAt: new Date().toISOString() })};`;
      } catch (err) {
        console.warn(`[content] Could not save a backup copy during the build (${err.message}).`);
        return 'export default null;';
      }
    },
  };
}
