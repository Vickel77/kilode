// Serves /sitemap-index.xml, the address search engines are given in
// robots.txt. It points to /sitemap-0.xml, which lists every page.
export function GET({ site }) {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${new URL("/sitemap-0.xml", site)}</loc></sitemap>
</sitemapindex>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
