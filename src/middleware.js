// ============================================================================
// CACHING
// ----------------------------------------------------------------------------
// Pages are rendered when visitors ask for them, with the latest stories from
// Contentful. Vercel's cache keeps each finished page for a minute and hands
// the same copy to everyone in that time, so the site stays fast and
// Contentful is not asked again for every visitor.
//
//   s-maxage=60                 a page is reused for 60 seconds
//   stale-while-revalidate      after that, the next visitor still gets the
//                               cached page instantly while a fresh one is
//                               made in the background
//
// A story published in Contentful is therefore live within about two minutes,
// with no rebuild. The back office (/admin) sets its own no-store header and
// is never cached.
// ============================================================================
import { defineMiddleware } from "astro:middleware";

const PAGE_CACHE = "public, max-age=0, s-maxage=60, stale-while-revalidate=3600";

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const { method } = context.request;
  if (
    (method === "GET" || method === "HEAD") &&
    response.status === 200 &&
    !context.url.pathname.startsWith("/admin") &&
    !response.headers.has("Cache-Control")
  ) {
    try {
      response.headers.set("Cache-Control", PAGE_CACHE);
    } catch {
      // Some responses (redirects, for one) cannot be changed; leave them.
    }
  }
  return response;
});
