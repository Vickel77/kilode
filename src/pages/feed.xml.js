// Serves /feed.xml from the current stories, rendered on request.
import { getOrderedStories, BYLINE } from "../lib/content.js";
import { SECTIONS } from "../lib/sections.js";

const SITE = "https://kilodenews.com";

function esc(t) {
  return String(t)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function GET() {
  const stories = await getOrderedStories();
  const SEC = Object.fromEntries(SECTIONS.map((x) => [x.id, x.name]));

  const base = new Date(2026, 6, 25, 9, 0, 0);
  const items = stories.map((s, i) => {
    const pub = (s.published && !Number.isNaN(Date.parse(s.published))
      ? new Date(s.published)
      : new Date(base.getTime() - i * 7 * 3600 * 1000)).toUTCString();
    return `    <item>
      <title>${esc(s.hed)}</title>
      <link>${SITE}/story/${s.id}/</link>
      <guid isPermaLink="false">kilode-${s.id}</guid>
      <dc:creator>${esc(BYLINE)}</dc:creator>
      <category>${esc(SEC[s.section] || "News")}</category>
      <pubDate>${pub}</pubDate>
      <description>${esc(s.dek)}</description>${
        s.video
          ? `\n      <media:content url="${esc(s.video.url)}" medium="video"/>` +
            (s.video.thumb ? `\n      <media:thumbnail url="${esc(s.video.thumb)}"/>` : "")
          : ""
      }
    </item>`;
  }).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>Kilode News</title>
    <link>${SITE}/</link>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
    <description>What is happening, and why it matters. Everyday news, world news and gospel news for Nigeria.</description>
    <language>en-NG</language>
    <generator>Kilode News on Astro</generator>
${items}
  </channel>
</rss>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
