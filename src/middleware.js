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
import { CONTENT_SOURCE, CONTENT_PROBLEM } from "./lib/content.js";

const PAGE_CACHE = "public, max-age=0, s-maxage=60, stale-while-revalidate=3600";

export const onRequest = defineMiddleware(async (context, next) => {
  let response;
  try {
    response = await next();
  } catch (err) {
    console.error(err);
    return new Response("Internal server error", {
      status: 500,
      headers: { "Content-Type": "text/plain", "Cache-Control": "no-store", "X-Kilode-Content": contentNote() },
    });
  }
  if (!context.url.pathname.startsWith("/admin")) {
    try {
      response.headers.set("X-Kilode-Content", contentNote());
    } catch {}
  }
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

// Where the stories came from, and why the live ones failed if they did:
// "contentful", or e.g. "backup; Contentful answered 401 AccessTokenInvalid".
// Never contains a key.
function contentNote() {
  const note = [CONTENT_SOURCE, CONTENT_PROBLEM].filter(Boolean).join("; ");
  return note.replace(/[^\x20-\x7e]/g, " ").slice(0, 300);
}
