// ============================================================================
// CONTENT LAYER
// ----------------------------------------------------------------------------
// This is the single place the whole site asks for its stories. It does one
// clever thing: if your Contentful keys are present, it fetches live stories
// from Contentful. If they are not, it falls back to the sample data so the
// site still runs and looks complete.
//
// That means you can run this project TODAY with no account, see it working,
// and connect Contentful whenever you are ready. Nothing else in the site
// needs to change when you switch; every page calls the same functions below.
//
// The functions every page uses:
//   getAllStories()            -> every story, newest-feeling first
//   getStory(id)               -> one story by its id/slug
//   bySection(section)         -> stories in one section (see sections.js)
//   leadOf(section)            -> the featured story for a section
//   catsIn(section)            -> the list of categories in a section
//   byCat(section, cat)        -> stories in one category of a section
//   slugify(text)              -> makes "Gospel music" into "gospel-music"
// ============================================================================

import { SAMPLE_STORIES } from "./sample-data.js";
import { SECTIONS, sectionId } from "./sections.js";

// Every story is credited to the publication itself.
export const BYLINE = "Kilode News";

// --- Read the Contentful keys from the environment (the .env file). ----------
// import.meta.env is how Astro exposes environment variables at build time.
const SPACE_ID = import.meta.env.CONTENTFUL_SPACE_ID;
const DELIVERY_TOKEN = import.meta.env.CONTENTFUL_DELIVERY_TOKEN;
const PREVIEW_TOKEN = import.meta.env.CONTENTFUL_PREVIEW_TOKEN;

// We consider Contentful "connected" only if both the space and a token exist.
const USING_CONTENTFUL = Boolean(SPACE_ID && (DELIVERY_TOKEN || PREVIEW_TOKEN));

export const CONTENT_SOURCE = USING_CONTENTFUL ? "contentful" : "sample";

// ---------------------------------------------------------------------------
// Small helper used everywhere: turn text into a URL-friendly slug.
// "Gospel music" -> "gospel-music"
// ---------------------------------------------------------------------------
export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// ---------------------------------------------------------------------------
// LOADING THE STORIES
// ---------------------------------------------------------------------------
// This runs once, at build time. It returns a normalised array of stories in
// the SAME shape whether they came from Contentful or the sample file, so the
// rest of the site never has to care where they came from.
// ---------------------------------------------------------------------------
let _cache = null;

async function loadStories() {
  if (_cache) return _cache;

  if (!USING_CONTENTFUL) {
    // No keys yet: use the sample stories. They are already in our shape.
    _cache = SAMPLE_STORIES.slice();
    return _cache;
  }

  // Keys present: fetch from Contentful.
  // We import the SDK lazily so the sample-only mode does not need it loaded.
  const contentful = await import("contentful");
  const { documentToHtmlString } = await import(
    "@contentful/rich-text-html-renderer"
  );

  const client = contentful.createClient({
    space: SPACE_ID,
    // In dev we use the preview token (shows drafts); in build, the delivery
    // token (published only). This mirrors the official Astro + Contentful setup.
    accessToken: import.meta.env.DEV
      ? PREVIEW_TOKEN || DELIVERY_TOKEN
      : DELIVERY_TOKEN,
    host: import.meta.env.DEV ? "preview.contentful.com" : "cdn.contentful.com",
  });

  const entries = await client.getEntries({
    content_type: "article",
    limit: 1000,
  });

  // Turn each Contentful entry into the same shape the sample stories use,
  // so the rest of the site is identical either way.
  _cache = entries.items.map((item) => {
    const f = item.fields;
    return {
      id: f.slug,
      section: sectionId(f.section),
      cat: f.category || "News",
      hed: f.title,
      dek: f.dek || "",
      date: f.date
        ? new Date(f.date).toLocaleDateString("en-GB", {
            day: "numeric", month: "long", year: "numeric",
          })
        : "",
      read: f.readTime || "5 min",
      lead: Boolean(f.featured),
      // The Kilode answer: three optional short-text fields. Hidden if empty.
      answer: f.answerWhat && f.answerWhy && f.answerYou
        ? { what: f.answerWhat, why: f.answerWhy, you: f.answerYou }
        : null,
      // The body arrives as Contentful "rich text"; turn it into HTML.
      bodyHtml: f.body ? documentToHtmlString(f.body) : "",
      // Cover image, if one was uploaded.
      image: f.coverImage?.fields?.file?.url
        ? "https:" + f.coverImage.fields.file.url
        : null,
    };
  });

  return _cache;
}

// ---------------------------------------------------------------------------
// THE FUNCTIONS PAGES CALL
// ---------------------------------------------------------------------------

export async function getAllStories() {
  return await loadStories();
}

export async function getStory(id) {
  const all = await loadStories();
  return all.find((s) => s.id === id) || null;
}

export async function bySection(section) {
  const all = await loadStories();
  return all.filter((s) => s.section === section);
}

export async function leadOf(section) {
  const inSection = await bySection(section);
  return inSection.find((s) => s.lead) || inSection[0] || null;
}

export async function catsIn(section) {
  const inSection = await bySection(section);
  const seen = [];
  for (const s of inSection) if (!seen.includes(s.cat)) seen.push(s.cat);
  return seen;
}

export async function byCat(section, cat) {
  const inSection = await bySection(section);
  return inSection.filter((s) => slugify(s.cat) === slugify(cat));
}




// Ordered so section leads come first, then the rest. Used by home + feed.
export async function getOrderedStories() {
  const all = await loadStories();
  const order = [];
  const seen = new Set();
  for (const section of SECTIONS.map((x) => x.id)) {
    const lead = all.find((s) => s.section === section && s.lead);
    if (lead && !seen.has(lead.id)) { order.push(lead); seen.add(lead.id); }
  }
  for (const s of all) if (!seen.has(s.id)) { order.push(s); seen.add(s.id); }
  return order;
}
