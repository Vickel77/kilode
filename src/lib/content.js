// ============================================================================
// CONTENT LAYER
// ----------------------------------------------------------------------------
// This is the single place the whole site asks for its stories. If your
// Contentful keys are present, it fetches live stories from Contentful. If they
// are not (or Contentful has no articles yet), it falls back to the sample data
// so the site still runs and looks complete.
//
// Nothing else in the site needs to change when you switch; every page calls
// the same functions below and receives stories in the same shape.
//
// The functions every page uses:
//   getAllStories()            -> every story, newest first
//   getStory(id)               -> one story by its id/slug
//   bySection(section)         -> stories in one section (see sections.js)
//   leadOf(section)            -> the featured story for a section
//   catsIn(section)            -> the list of categories in a section
//   byCat(section, cat)        -> stories in one category of a section
//   getOrderedStories()        -> section leads first, then the rest
//   slugify(text)              -> makes "Gospel music" into "gospel-music"
//
// The shape of one story (both sources):
//   id        URL slug, e.g. "lagos-rail-extension"
//   section   primary section id ("news", "business", ...)
//   sections  every section the story belongs to (Contentful's Section field
//             is a list, so one story can appear in several sections)
//   cat       category label
//   hed, dek  headline and standfirst
//   date      display date, e.g. "25 July 2026"
//   published ISO date string (Contentful only), used for sorting and the feed
//   read      reading time, e.g. "4 min"
//   lead      true if this is the section's featured story
//   answer    { what, why, you } or null
//   bodyHtml  finished HTML (Contentful) / body: blocks (samples)
//   image     { url, alt, title, width, height, type } or null
//   video     { provider, id, url, embedUrl, thumb, ... } or null (see video.js)
// ============================================================================

import { getSecret } from "astro:env/server";
import resolveResponse from "contentful-resolve-response";
import { documentToHtmlString } from "@contentful/rich-text-html-renderer";
import BACKUP from "virtual:kilode-backup";
import { fetchRawEntries } from "./contentful-api.js";
import { SAMPLE_STORIES } from "./sample-data.js";
import { SECTIONS, findSectionId } from "./sections.js";
import { slugify } from "./slugify.js";
import { toVideo, parseVideoUrl, videoPlayerHtml } from "./video.js";

export { slugify };

// Every story is credited to the publication itself.
export const BYLINE = "Kilode News";

// --- Contentful settings, read from the environment. ------------------------
// getSecret reads them when the page runs (the .env file in development, the
// project's environment variables on Vercel), so they are never baked into
// the built files.
const DEV = import.meta.env.DEV;
const secret = (name) => getSecret(name);
const SPACE_ID = secret("CONTENTFUL_SPACE_ID");
const DELIVERY_TOKEN = secret("CONTENTFUL_DELIVERY_TOKEN");
const PREVIEW_TOKEN = secret("CONTENTFUL_PREVIEW_TOKEN");
const ENVIRONMENT = secret("CONTENTFUL_ENVIRONMENT") || "master";
const CONTENT_TYPE = secret("CONTENTFUL_CONTENT_TYPE") || "article";

// Drafts (the Preview API) are shown in `npm run dev` by default, and never on
// the live site unless you set CONTENTFUL_PREVIEW=true. Set it to "false" to
// see only published stories while developing.
const WANT_PREVIEW =
  secret("CONTENTFUL_PREVIEW") === "true" ||
  (DEV && secret("CONTENTFUL_PREVIEW") !== "false");

const USING_CONTENTFUL = Boolean(SPACE_ID && (DELIVERY_TOKEN || PREVIEW_TOKEN));

// "contentful" or "sample". Final once the stories have loaded; see getContentSource().
export let CONTENT_SOURCE = USING_CONTENTFUL ? "contentful" : "sample";
export async function getContentSource() {
  await loadStories();
  return CONTENT_SOURCE;
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
function escAttr(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Return the first field that has a value. Lets the site accept both the field
// IDs in the live content model and the ones the README originally suggested.
function pick(fields, ...names) {
  for (const n of names) {
    const v = fields[n];
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return undefined;
}

function text(v) {
  return typeof v === "string" ? v.trim() : "";
}

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos",
  });
}

// Every word in a rich-text document, for reading time and search.
function richTextPlain(node) {
  if (!node) return "";
  if (node.nodeType === "text") return node.value || "";
  return (node.content || []).map(richTextPlain).join(" ");
}

function readingTime(...texts) {
  const words = texts.join(" ").split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min`;
}

// Contentful's Section field is a list. Accept a single string too, and
// "News, Politics" typed into one box. Unknown names are reported and skipped.
function resolveSections(raw, entryLabel) {
  const values = (Array.isArray(raw) ? raw : [raw])
    .flatMap((v) => String(v ?? "").split(","))
    .map((v) => v.trim())
    .filter(Boolean);
  const ids = [];
  for (const v of values) {
    const id = findSectionId(v);
    if (!id) console.warn(`[content] "${entryLabel}": unknown section "${v}" (see src/lib/sections.js)`);
    else if (!ids.includes(id)) ids.push(id);
  }
  return ids.length ? ids : ["news"];
}

function toImage(asset) {
  const file = asset?.fields?.file;
  if (!file?.url) return null;
  return {
    url: file.url.startsWith("//") ? "https:" + file.url : file.url,
    alt: text(asset.fields.description) || text(asset.fields.title),
    title: text(asset.fields.title),
    width: file.details?.image?.width || null,
    height: file.details?.image?.height || null,
    type: file.contentType || "",
  };
}

// ---------------------------------------------------------------------------
// RICH TEXT -> HTML
// Handles the things the default renderer drops: images embedded in the body,
// links to other articles, and external links.
// ---------------------------------------------------------------------------
// Identifies a video regardless of how its link was written.
function videoKey(v) {
  return v.provider === "file" ? v.url : `${v.provider}:${v.id}`;
}

function richTextToHtml(doc, documentToHtmlString, slugByEntryId, leadVideo = null) {
  // Each video is shown once per article; the lead video (the Video field)
  // counts as already shown.
  const shown = new Set(leadVideo ? [videoKey(leadVideo)] : []);
  const articleHref = (target) => {
    const slug = slugByEntryId.get(target?.sys?.id);
    return slug ? `/story/${slug}/` : null;
  };
  const assetHtml = (target) => {
    const img = toImage(target);
    if (!img) return "";
    const vid = toVideo(target);
    if (vid) return videoPlayerHtml(vid, { title: img.title || "Video", caption: text(target.fields.description) });
    if (img.type.startsWith("image/")) {
      const size = img.width && img.height ? ` width="${img.width}" height="${img.height}"` : "";
      const cap = text(target.fields.description);
      return `<figure><img src="${escAttr(img.url)}" alt="${escAttr(img.alt)}"${size} loading="lazy" decoding="async">${
        cap ? `<figcaption>${escAttr(cap)}</figcaption>` : ""
      }</figure>`;
    }
    return `<p><a href="${escAttr(img.url)}">${escAttr(img.title || "Download file")}</a></p>`;
  };

  // A paragraph that holds nothing but a YouTube/Vimeo link (pasted as plain
  // text or as a hyperlink) becomes a player, the way most editors behave.
  const lonelyVideo = (node) => {
    const parts = (node.content || []).filter(
      (n) => !(n.nodeType === "text" && !n.value.trim())
    );
    if (parts.length !== 1) return null;
    const only = parts[0];
    if (only.nodeType === "hyperlink") return parseVideoUrl(only.data.uri);
    if (only.nodeType === "text" && /^\S+$/.test(only.value.trim())) return parseVideoUrl(only.value.trim());
    return null;
  };

  // A paragraph that mentions a YouTube/Vimeo link among other words ("Watch
  // the full clip on our channel: https://youtu.be/..."). The words stay, the
  // bare address is taken out of the text, and the player follows it.
  const mentionedVideo = (node) => {
    let found = null;
    const content = (node.content || []).map((n) => {
      if (n.nodeType === "hyperlink") {
        const v = parseVideoUrl(n.data?.uri);
        if (v && !found) found = v;
        return n;
      }
      if (n.nodeType !== "text") return n;
      const value = n.value.replace(/https?:\/\/[^\s<>"]+/g, (url) => {
        const v = parseVideoUrl(url.replace(/[.,;:!?)]+$/, ""));
        if (!v) return url;
        if (!found) found = v;
        return "";
      });
      return value === n.value ? n : { ...n, value: value.replace(/\s*[:\-–—]\s*$/, "").replace(/\s{2,}/g, " ") };
    });
    return found ? { video: found, node: { ...node, content } } : null;
  };

  const player = (vid) => {
    const key = videoKey(vid);
    if (shown.has(key)) return "";
    shown.add(key);
    return videoPlayerHtml(vid);
  };

  return documentToHtmlString(doc, {
    renderNode: {
      paragraph: (node, next) => {
        const vid = lonelyVideo(node);
        if (vid) return player(vid) || `<p>${next(node.content)}</p>`;
        const mention = mentionedVideo(node);
        if (mention) {
          const html = player(mention.video);
          if (html) return `<p>${next(mention.node.content)}</p>${html}`;
        }
        return `<p>${next(node.content)}</p>`;
      },
      "embedded-asset-block": (node) => assetHtml(node.data.target),
      "embedded-entry-block": (node) => {
        const t = node.data.target;
        // An embedded "video" entry (any content type with a url field).
        const vid = toVideo(pick(t?.fields || {}, "videoUrl", "youtubeUrl", "url", "video"));
        if (vid) return videoPlayerHtml(vid, { title: t.fields.title || "Video", caption: text(t.fields.caption || t.fields.description) });
        const href = articleHref(t);
        const title = t?.fields?.title;
        return href && title
          ? `<p class="related"><a href="${href}">Read: ${escAttr(title)}</a></p>`
          : "";
      },
      "embedded-entry-inline": (node) => {
        const t = node.data.target;
        const href = articleHref(t);
        return href ? `<a href="${href}">${escAttr(t.fields.title)}</a>` : "";
      },
      "entry-hyperlink": (node, next) => {
        const href = articleHref(node.data.target);
        const inner = next(node.content);
        return href ? `<a href="${href}">${inner}</a>` : inner;
      },
      "asset-hyperlink": (node, next) => {
        const img = toImage(node.data.target);
        const inner = next(node.content);
        return img ? `<a href="${escAttr(img.url)}">${inner}</a>` : inner;
      },
      hyperlink: (node, next) => {
        const uri = String(node.data.uri || "");
        const external = /^https?:\/\//i.test(uri);
        return `<a href="${escAttr(uri)}"${
          external ? ' target="_blank" rel="noopener noreferrer"' : ""
        }>${next(node.content)}</a>`;
      },
    },
  });
}

// ---------------------------------------------------------------------------
// FETCHING FROM CONTENTFUL
// ---------------------------------------------------------------------------
// Contentful's raw answer with links resolved: linked images and articles
// become the objects themselves (as the official client does), and links to
// anything missing or unpublished are dropped.
function resolveEntries(raw) {
  return resolveResponse(structuredClone(raw), { removeUnresolved: true });
}

async function fetchContentfulEntries() {
  // Preview API needs the preview token; the Delivery API needs the delivery
  // token. Pick whichever pair is actually available.
  const usePreview = Boolean((WANT_PREVIEW && PREVIEW_TOKEN) || !DELIVERY_TOKEN);
  const raw = await fetchRawEntries({
    space: SPACE_ID,
    environment: ENVIRONMENT,
    token: usePreview ? PREVIEW_TOKEN : DELIVERY_TOKEN,
    preview: usePreview,
    contentType: CONTENT_TYPE,
  });
  const items = resolveEntries(raw);
  console.info(
    `[content] Contentful (${usePreview ? "preview, drafts included" : "published"}): ${items.length} ${CONTENT_TYPE} entries`
  );
  return items;
}

async function loadFromContentful(entries) {
  entries ??= await fetchContentfulEntries();

  // Pass 1: give every entry a unique slug, so rich-text links between
  // articles can be resolved in pass 2.
  const slugByEntryId = new Map();
  const used = new Set();
  for (const item of entries) {
    const f = item.fields;
    let base = slugify(pick(f, "slug")) || slugify(pick(f, "title")) || item.sys.id.toLowerCase();
    let slug = base;
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
    if (slug !== base) console.warn(`[content] duplicate slug "${base}", using "${slug}"`);
    used.add(slug);
    slugByEntryId.set(item.sys.id, slug);
  }

  // Pass 2: normalise into the site's story shape.
  const stories = [];
  for (const item of entries) {
    const f = item.fields;
    const hed = text(pick(f, "title"));
    if (!hed) {
      console.warn(`[content] skipping entry ${item.sys.id}: it has no title yet`);
      continue;
    }
    const sections = resolveSections(pick(f, "section", "sections"), hed);
    const dek = text(pick(f, "dek"));
    const body = pick(f, "body");
    const published = pick(f, "date") || item.sys.createdAt;

    const what = text(pick(f, "whatHappened", "answerWhat"));
    const why = text(pick(f, "whyItMatters", "answerWhy"));
    const you = text(pick(f, "whatItMeansForYou", "answerYou"));

    const rawVideo = pick(f, "videoUrl", "youtubeUrl", "video");
    const video = toVideo(rawVideo);
    if (rawVideo && !video) console.warn(`[content] "${hed}": could not understand video "${typeof rawVideo === "string" ? rawVideo : "asset"}"`);

    stories.push({
      id: slugByEntryId.get(item.sys.id),
      entryId: item.sys.id,
      section: sections[0],
      sections,
      cat: text(pick(f, "category")) || "News",
      hed,
      dek,
      date: formatDate(published),
      published,
      read: text(pick(f, "readTime")) || readingTime(dek, richTextPlain(body)),
      lead: Boolean(pick(f, "featured")),
      // The Kilode answer box shows only when all three lines are filled in.
      answer: what && why && you ? { what, why, you } : null,
      bodyHtml: body?.nodeType === "document" ? richTextToHtml(body, documentToHtmlString, slugByEntryId, video) : "",
      image: toImage(pick(f, "coverImage")),
      // Optional lead video: a YouTube/Vimeo link, or an uploaded video file.
      video,
      // Fallback gradient when there is no cover image (matches the samples).
      p: `p${(stories.length % 6) + 1}`,
    });
  }

  // Newest first (Contentful already orders by date; this keeps it stable
  // when dates are missing and createdAt is used instead).
  stories.sort((a, b) => String(b.published).localeCompare(String(a.published)));
  return stories;
}

// ---------------------------------------------------------------------------
// LOADING THE STORIES
// Pages are rendered when visitors ask for them, so stories are fetched from
// Contentful while the site is running, not only when it is built. To keep
// Contentful requests low, one copy is kept in memory for STORIES_TTL_MS and
// shared by every page rendered in that time. Vercel's cache adds a second
// layer in front (see src/middleware.js), so a newly published story is live
// within about two minutes, with no rebuild.
//
// If Contentful cannot be reached, the last stories that loaded keep being
// served rather than an error page.
// ---------------------------------------------------------------------------
const STORIES_TTL_MS = 60_000;
let _promise = null;
let _loadedAt = 0;
let _lastGood = null;

function samples() {
  return SAMPLE_STORIES.map((s) => ({ ...s, sections: s.sections || [s.section] }));
}

function loadStories() {
  const fresh = Date.now() - _loadedAt < STORIES_TTL_MS;
  if (!_promise || !fresh) {
    _loadedAt = Date.now();
    _promise = doLoad().then(
      (stories) => (_lastGood = stories),
      (err) => {
        _loadedAt = 0; // try again on the next request
        if (_lastGood) {
          console.warn(`[content] ${err.message}. Serving the last stories that loaded.`);
          return _lastGood;
        }
        throw err;
      }
    );
  }
  return _promise;
}

// Drops the copy in memory, so the next page fetches fresh stories. The back
// office calls this after an import.
export function forgetStories() {
  _loadedAt = 0;
}

// Why the live stories could not be loaded, or "" when they could. Sent in
// the X-Kilode-Content header (see src/middleware.js) to help diagnose.
export let CONTENT_PROBLEM = "";

async function doLoad() {
  if (!USING_CONTENTFUL) {
    CONTENT_SOURCE = "sample";
    return samples();
  }

  try {
    const stories = await loadFromContentful();
    CONTENT_PROBLEM = "";
    if (stories.length) {
      CONTENT_SOURCE = "contentful";
      return stories;
    }
    console.warn(
      "[content] Contentful is connected but has no articles yet" +
        (WANT_PREVIEW ? "" : " (only PUBLISHED entries are shown)") +
        ". Showing the sample stories until you add some."
    );
  } catch (err) {
    CONTENT_PROBLEM = err.message;
    if (!DEV) {
      // On the live site, fall back to the copy saved during the build, so a
      // Contentful problem never takes the site down. Never the samples.
      if (BACKUP?.items?.length) {
        console.error(`[content] Could not load stories from Contentful: ${err.message}. Showing the copy saved at build time (${BACKUP.savedAt}).`);
        CONTENT_SOURCE = "backup";
        return loadFromContentful(resolveEntries(BACKUP));
      }
      throw new Error(`[content] Could not load stories from Contentful: ${err.message}`, { cause: err });
    }
    console.warn(`[content] Contentful request failed (${err.message}). Using sample stories in dev.`);
  }
  CONTENT_SOURCE = "sample";
  return samples();
}

// ---------------------------------------------------------------------------
// THE FUNCTIONS PAGES CALL
// ---------------------------------------------------------------------------
const inSection = (s, section) => (s.sections || [s.section]).includes(section);

export async function getAllStories() {
  return await loadStories();
}

export async function getStory(id) {
  const all = await loadStories();
  return all.find((s) => s.id === id) || null;
}

export async function bySection(section) {
  const all = await loadStories();
  return all.filter((s) => inSection(s, section));
}

export async function leadOf(section) {
  const list = await bySection(section);
  return list.find((s) => s.lead) || list[0] || null;
}

export async function catsIn(section) {
  const list = await bySection(section);
  const seen = [];
  for (const s of list) if (!seen.includes(s.cat)) seen.push(s.cat);
  return seen;
}

export async function byCat(section, cat) {
  const list = await bySection(section);
  return list.filter((s) => slugify(s.cat) === slugify(cat));
}

// Ordered so section leads come first, then the rest. Used by home + feed.
export async function getOrderedStories() {
  const all = await loadStories();
  const order = [];
  const seen = new Set();
  for (const section of SECTIONS.map((x) => x.id)) {
    const lead = all.find((s) => inSection(s, section) && s.lead);
    if (lead && !seen.has(lead.id)) { order.push(lead); seen.add(lead.id); }
  }
  for (const s of all) if (!seen.has(s.id)) { order.push(s); seen.add(s.id); }
  return order;
}
