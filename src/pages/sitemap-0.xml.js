// Serves /sitemap-0.xml: every page on the site, built from the current
// stories when it is requested, so new stories are listed as soon as they are
// published. The address comes from 'site' in astro.config.mjs.
import { getAllStories, catsIn, slugify } from "../lib/content.js";
import { SECTIONS } from "../lib/sections.js";

const PAGES = ["/", "/search/", "/about/", "/advertise/", "/contact/", "/tip/", "/privacy/", "/terms/"];

function esc(t) {
  return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function GET({ site }) {
  const urls = PAGES.map((path) => ({ path }));
  for (const sec of SECTIONS) {
    urls.push({ path: `/section/${sec.id}/` });
    for (const c of await catsIn(sec.id)) urls.push({ path: `/topic/${sec.id}/${slugify(c)}/` });
  }
  for (const s of await getAllStories()) {
    const day = s.published && !Number.isNaN(Date.parse(s.published)) ? s.published.slice(0, 10) : "";
    urls.push({ path: `/story/${s.id}/`, lastmod: day });
  }

  const body = urls
    .map((u) => `  <url><loc>${esc(new URL(u.path, site))}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
