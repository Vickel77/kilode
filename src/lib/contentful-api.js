// ============================================================================
// CONTENTFUL REQUESTS
// ----------------------------------------------------------------------------
// Fetches every article from Contentful's Delivery (or Preview) API with plain
// HTTPS requests. Used in two places:
//   - while the site runs, for the latest stories (src/lib/content.js)
//   - once during the build, to keep a backup copy inside the deployment
//     (astro.config.mjs), shown if Contentful cannot be reached later.
// No Astro imports here, so the build config can use it too.
// ============================================================================

const PAGE = 100;

// Returns Contentful's raw answer: { items, includes: { Entry, Asset } }.
// Plain JSON, so it can be stored as the backup copy.
export async function fetchRawEntries({ space, environment = "master", token, preview = false, contentType = "article" }) {
  const host = preview ? "preview.contentful.com" : "cdn.contentful.com";
  const items = [];
  const entries = new Map();
  const assets = new Map();
  for (let skip = 0; ; skip += PAGE) {
    const url = new URL(`https://${host}/spaces/${encodeURIComponent(space)}/environments/${encodeURIComponent(environment)}/entries`);
    url.search = new URLSearchParams({
      content_type: contentType,
      order: "-fields.date,-sys.createdAt",
      include: "2",
      limit: String(PAGE),
      skip: String(skip),
    }).toString();
    const data = await getJson(url, token);
    items.push(...(data.items || []));
    for (const e of data.includes?.Entry || []) entries.set(e.sys.id, e);
    for (const a of data.includes?.Asset || []) assets.set(a.sys.id, a);
    if (skip + PAGE >= (data.total || 0)) break;
  }
  return { items, includes: { Entry: [...entries.values()], Asset: [...assets.values()] } };
}

async function getJson(url, token, attempt = 1) {
  let res;
  try {
    res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15_000),
    });
  } catch (err) {
    if (attempt < 3) return getJson(url, token, attempt + 1);
    throw new Error(`Contentful could not be reached (${err.cause?.code || err.name || err.message})`);
  }
  if (res.status === 429 && attempt < 4) {
    const wait = Number(res.headers.get("x-contentful-ratelimit-reset")) || 1;
    await new Promise((r) => setTimeout(r, Math.min(wait, 5) * 1000));
    return getJson(url, token, attempt + 1);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    // e.g. "401 AccessTokenInvalid" or "404 NotFound". Never includes the token.
    const id = body?.sys?.id || res.statusText || "error";
    throw new Error(`Contentful answered ${res.status} ${id}${body?.message ? `: ${body.message}` : ""}`);
  }
  return body;
}
