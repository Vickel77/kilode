// ============================================================================
// BACK OFFICE: READING UPLOADED FILES
// ----------------------------------------------------------------------------
// Turns any supported JSON file into one list of items ready for Contentful,
// each checked against the real content model. Nothing here touches the network.
//
// Understood:
//   - Contentful exports        { entries: [...], assets: [...] }
//   - Contentful API responses  { items: [...], includes: {...} }
//   - Single Contentful entries { sys, fields }, or a list of them
//   - A .zip holding any of these, plus the image files they use
//   - Plain stories             { title, body, ... }, or Kilode's own shape
//                               { hed, dek, cat, answer, body: [blocks] }
//
// model = { contentTypes: Map(id -> { name, displayField, fields }),
//           locales: [codes], defaultLocale, articleType }
// ============================================================================

import { createHash } from "node:crypto";
import { posix } from "node:path";
import { findSectionId, SECTION_BY_ID } from "../src/lib/sections.js";
import { slugify } from "../src/lib/slugify.js";
import { unzip } from "./unzip.js";

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const isEmpty = (v) => v === undefined || v === null || v === "";
const VALID_ID = /^[A-Za-z0-9._-]{1,64}$/;

// file = { name, text } for JSON, or { name, zip } with the zip as base64.
export function parseFile(file, model) {
  return file.zip === undefined ? parseJson(file.text, model) : parseZip(file.zip, model);
}

function parseZip(base64, model) {
  let contents;
  try {
    contents = unzip(Buffer.from(base64, "base64"));
  } catch (err) {
    const message = err instanceof RangeError ? "This .zip file is damaged or too large." : err.message;
    return { items: [], notes: [], error: message };
  }
  const items = [];
  const notes = [];
  for (const [path, data] of contents) {
    if (!/\.json$/i.test(path) || /(^|\/)package(-lock)?\.json$/.test(path)) continue;
    const result = parseJson(data.toString("utf8"), model, { contents, folder: posix.dirname(path) });
    if (result.error && !result.ignorable) return { items: [], notes: [], error: `${path}: ${result.error}` };
    items.push(...result.items);
    notes.push(...result.notes.map((n) => `${path}: ${n}`));
  }
  return { items, notes, error: items.length ? null : "No stories or images were found in this .zip file." };
}

function parseJson(text, model, zip) {
  let data;
  try {
    data = JSON.parse(text.replace(/^﻿/, ""));
  } catch (err) {
    return { items: [], notes: [], error: `This is not valid JSON: ${err.message}` };
  }

  // A content type definition: the model in your space is never changed here.
  if (Array.isArray(data?.fields)) {
    return { items: [], notes: [], ignorable: true, error: "This describes a content type, not stories." };
  }

  const notes = [];
  const items = collect(data, notes).map((raw) => toItem(raw, model, zip));
  if (!items.length) {
    return { items, notes, ignorable: true, error: "No stories, entries or assets were found in this file." };
  }
  return { items, notes, error: null };
}

// Unwrap whatever container the file uses into a flat list of raw records.
function collect(data, notes) {
  if (Array.isArray(data)) return data;
  if (!isObject(data)) return [];

  if (data.sys?.type !== "Array" && (data.sys || data.fields)) return [data];

  if (Array.isArray(data.items)) {
    return [...(data.includes?.Asset || []), ...(data.includes?.Entry || []), ...data.items];
  }
  const exportKeys = ["entries", "assets", "contentTypes", "locales", "editorInterfaces", "tags", "webhooks", "roles"];
  if (exportKeys.some((k) => Array.isArray(data[k]))) {
    const ignored = exportKeys.slice(2).filter((k) => data[k]?.length);
    if (ignored.length) notes.push(`Only entries and assets are imported. Ignored: ${ignored.join(", ")}.`);
    return [...(data.assets || []), ...(data.entries || [])];
  }
  return [data];
}

function toItem(raw, model, zip) {
  const item = {
    kind: "entry", id: null, contentType: null, fields: {},
    title: "Untitled", slug: null, section: "", errors: [], warnings: [],
  };
  if (!isObject(raw)) {
    item.errors.push("This is not a story or a Contentful entry.");
    return item;
  }

  // Some tools leave the type out; only assets have a file.
  const type = raw.sys?.type || (raw.fields?.file ? "Asset" : undefined);
  if (type && type !== "Entry" && type !== "Asset") {
    item.title = raw.name || raw.sys.id || type;
    item.errors.push(`Contentful "${type}" records cannot be imported here, only entries and assets.`);
    return item;
  }
  if (raw.sys?.id !== undefined) {
    item.id = String(raw.sys.id);
    if (!VALID_ID.test(item.id)) item.errors.push(`"${item.id}" is not a valid Contentful ID.`);
  }

  if (type === "Asset") readAsset(raw, item, model, zip);
  else if (isObject(raw.fields)) readEntry(raw, item, model);
  else readPlainStory(raw, item, model);
  return item;
}

// ---------------------------------------------------------------------------
// LOCALES
// Exports and the Management API wrap each value: { "en-US": value }.
// The Delivery API does not. Bring both to the wrapped form.
// ---------------------------------------------------------------------------
const LOCALE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const looksLocalised = (v) =>
  isObject(v) && !v.sys && Object.keys(v).length > 0 && Object.keys(v).every((k) => LOCALE.test(k));

function localise(fields, item, model) {
  const values = Object.values(fields).filter((v) => !isEmpty(v));
  const wrapped = values.length > 0 && values.every(looksLocalised);
  const out = {};
  const dropped = new Set();
  const moved = new Set();
  for (const [id, value] of Object.entries(fields)) {
    if (isEmpty(value)) continue;
    if (!wrapped) {
      out[id] = { [model.defaultLocale]: value };
      continue;
    }
    const codes = Object.keys(value);
    const kept = {};
    for (const code of codes) {
      if (isEmpty(value[code])) continue;
      if (model.locales.includes(code)) kept[code] = value[code];
      else if (codes.length === 1) {
        kept[model.defaultLocale] = value[code];
        moved.add(code);
      } else dropped.add(code);
    }
    if (Object.keys(kept).length) out[id] = kept;
  }
  if (moved.size) item.warnings.push(`Language ${[...moved].join(", ")} is not in your space, so it is saved as ${model.defaultLocale}.`);
  if (dropped.size) item.warnings.push(`Languages not in your space were left out: ${[...dropped].join(", ")}.`);
  return out;
}

// ---------------------------------------------------------------------------
// CONTENTFUL ASSETS AND ENTRIES
// ---------------------------------------------------------------------------
function readAsset(raw, item, model, zip) {
  item.kind = "asset";
  const fields = localise(raw.fields || {}, item, model);
  item.title = fields.title?.[model.defaultLocale] || item.id || "Untitled file";
  if (!item.id) item.errors.push("This asset has no ID, so stories cannot link to it.");

  const file = {};
  item.uploads = {}; // language -> image bytes, when the image came in the zip
  for (const [locale, f] of Object.entries(fields.file || {})) {
    const about = { fileName: f?.fileName || "file", contentType: f?.contentType || "application/octet-stream" };
    const bytes = findInZip(f, zip);
    if (bytes) {
      item.uploads[locale] = bytes;
      file[locale] = about;
      continue;
    }
    let url = f?.upload || f?.url;
    if (typeof url === "string" && url.startsWith("//")) url = "https:" + url;
    if (typeof url !== "string" || !/^https?:\/\//i.test(url)) {
      const name = f?.localPath || f?.fileName || "The image";
      item.errors.push(zip ? `"${name}" is not in the .zip file.` : `"${name}" is not included. Upload a .zip with the JSON and its images together.`);
      continue;
    }
    file[locale] = { ...about, upload: url };
  }
  if (!fields.file) item.errors.push("This asset has no file.");
  item.fields = { file };
  if (fields.title) item.fields.title = fields.title;
  if (fields.description) item.fields.description = fields.description;
}

// Looks only inside the uploaded zip, never on the computer's own disk.
function findInZip(f, zip) {
  if (!zip || !(f?.localPath || f?.fileName)) return null;
  const exact = f.localPath && zip.contents.get(posix.join(zip.folder, f.localPath));
  if (exact) return exact;
  if (f.upload || f.url) return null;
  const name = posix.basename(f.localPath || f.fileName);
  const matches = [...zip.contents.keys()].filter((p) => posix.basename(p) === name);
  return matches.length === 1 ? zip.contents.get(matches[0]) : null;
}

// Other names the site's fields have gone by, used when your model has no such field.
const RENAMED = { answerWhat: "whatHappened", answerWhy: "whyItMatters", answerYou: "whatItMeansForYou", videoUrl: "video" };

function adaptToModel(item, model) {
  const type = model.contentTypes.get(item.contentType);
  if (!type) return;
  const ids = new Set(type.fields.map((f) => f.id));
  for (const [from, to] of Object.entries(RENAMED)) {
    if (item.fields[from] && !ids.has(from) && ids.has(to)) {
      item.fields[to] ??= item.fields[from];
      delete item.fields[from];
    }
  }
  // The site works out reading time from the text.
  if (!ids.has("readTime")) delete item.fields.readTime;
  // One value where the model wants a list: "News" -> ["News"].
  for (const field of type.fields) {
    if (field.type !== "Array" || field.items?.type !== "Symbol") continue;
    const values = item.fields[field.id];
    for (const code in values) if (typeof values[code] === "string") values[code] = [values[code]];
  }
}

function readEntry(raw, item, model) {
  item.contentType = raw.sys?.contentType?.sys?.id || model.articleType;
  item.fields = localise(raw.fields, item, model);
  adaptToModel(item, model);
  if (raw.metadata?.tags?.length) item.warnings.push("Tags are not imported.");
  finishEntry(item, model);
}

// ---------------------------------------------------------------------------
// PLAIN STORIES (Kilode's own shape, or simple { title, body } objects)
// ---------------------------------------------------------------------------
const ALIASES = {
  title: ["title", "hed", "headline"],
  slug: ["slug", "id"],
  dek: ["dek", "standfirst", "excerpt"],
  section: ["sections", "section"],
  category: ["category", "cat"],
  date: ["date", "published"],
  body: ["body"],
  featured: ["featured", "lead"],
  whatHappened: ["whatHappened"],
  whyItMatters: ["whyItMatters"],
  whatItMeansForYou: ["whatItMeansForYou"],
};
const VIDEO_KEYS = ["videoUrl", "youtubeUrl", "video"];
// Worked out by the site itself, so not worth a warning.
const SILENT = new Set(["id", "read", "readTime", "p", "answer"]);

function readPlainStory(raw, item, model) {
  item.contentType = model.articleType;
  const values = {};
  const used = new Set(SILENT);
  for (const [field, names] of Object.entries(ALIASES)) {
    for (const n of names) {
      used.add(n);
      if (values[field] === undefined && !isEmpty(raw[n])) values[field] = raw[n];
    }
  }
  if (isObject(raw.answer)) {
    values.whatHappened ??= raw.answer.what;
    values.whyItMatters ??= raw.answer.why;
    values.whatItMeansForYou ??= raw.answer.you;
  }

  // The model may call its video field "video" or "videoUrl".
  const type = model.contentTypes.get(model.articleType);
  const videoField = type?.fields.find((f) => VIDEO_KEYS.includes(f.id) && f.type === "Symbol");
  const video = VIDEO_KEYS.map((k) => raw[k]).find((v) => !isEmpty(v));
  if (videoField && video !== undefined) {
    values[videoField.id] = video;
    VIDEO_KEYS.forEach((k) => used.add(k));
  }

  if (values.section !== undefined) values.section = sectionNames(values.section, item);
  if (values.date !== undefined) values.date = toIsoDate(values.date, item);
  if (values.body !== undefined) values.body = toRichText(values.body, item);
  values.slug = slugify(values.slug ?? values.title);

  const ignored = Object.keys(raw).filter((k) => !used.has(k) && !isEmpty(raw[k]));
  if (ignored.length) item.warnings.push(`Not imported: ${ignored.join(", ")}.`);

  for (const [k, v] of Object.entries(values)) {
    if (!isEmpty(v)) item.fields[k] = { [model.defaultLocale]: v };
  }
  if (!values.title) item.errors.push("This story has no title.");
  // A stable ID from the slug: uploading the same file twice finds the same story.
  if (values.slug) item.id = stableId(values.slug);
  item.generatedId = true;
  finishEntry(item, model);
}

function stableId(slug) {
  if (slug.length <= 64) return slug;
  return `${slug.slice(0, 55)}-${createHash("sha256").update(slug).digest("hex").slice(0, 8)}`;
}

function sectionNames(raw, item) {
  const names = [];
  for (const v of (Array.isArray(raw) ? raw : String(raw).split(","))) {
    const id = findSectionId(v);
    if (!id) item.warnings.push(`Section "${v}" is not one of the site's sections.`);
    const name = id ? SECTION_BY_ID[id].name : String(v).trim();
    if (name && !names.includes(name)) names.push(name);
  }
  return names;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
function toIsoDate(raw, item) {
  const v = String(raw).trim();
  if (isIsoDate(v)) return v;
  // "15 December 2026". Read by hand so the computer's time zone cannot shift the day.
  const m = v.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]{3,})\.?,?\s+(\d{4})$/i);
  const month = m ? MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1 : 0;
  if (month) {
    const iso = `${m[3]}-${String(month).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
    if (isIsoDate(iso)) return iso;
  }
  item.errors.push(`Could not understand the date "${v}". Use 2026-12-15 or 15 December 2026.`);
  return undefined;
}

function isIsoDate(v) {
  const m = typeof v === "string" && v.match(/^(\d{4}-\d{2}-\d{2})(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/);
  if (!m) return false;
  const day = new Date(`${m[1]}T00:00:00Z`);
  // Rejects 2026-02-31, which JavaScript would quietly roll into March.
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(m[1]) && !Number.isNaN(Date.parse(v));
}

// --- Body: blocks or plain text -> Contentful rich text ---------------------
const node = (nodeType, content, data = {}) => ({ nodeType, data, content });
const textNode = (value) => ({ nodeType: "text", value, marks: [], data: {} });
const para = (value) => node("paragraph", [textNode(value)]);

function toRichText(body, item) {
  if (isObject(body)) return body; // already rich text; checked with the other fields
  if (typeof body === "string") {
    return node("document", body.split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean).map(para));
  }
  if (!Array.isArray(body)) {
    item.errors.push("The body must be text, a list of blocks, or Contentful rich text.");
    return undefined;
  }
  const content = [];
  for (const b of body) {
    const type = typeof b === "string" ? "p" : b?.type;
    const value = typeof b === "string" ? b : b?.text;
    const list = { ul: "unordered-list", ol: "ordered-list" }[type];
    if (list && Array.isArray(b.items) && b.items.every((i) => typeof i === "string")) {
      content.push(node(list, b.items.map((i) => node("list-item", [para(i)]))));
    } else if (typeof value !== "string") {
      item.errors.push(`A "${type || "unknown"}" block in the body has no text.`);
    } else if (/^h[1-6]$/.test(type)) {
      content.push(node(`heading-${type[1]}`, [textNode(value)]));
    } else if (type === "quote" || type === "blockquote") {
      content.push(node("blockquote", [para(value)]));
    } else {
      if (type && type !== "p" && type !== "paragraph") item.warnings.push(`A "${type}" block was turned into a normal paragraph.`);
      content.push(para(value));
    }
  }
  return node("document", content);
}

// ---------------------------------------------------------------------------
// CHECKING AGAINST THE CONTENT MODEL
// ---------------------------------------------------------------------------
function finishEntry(item, model) {
  const locale = model.defaultLocale;
  const type = model.contentTypes.get(item.contentType);
  if (!type) {
    item.title = item.fields.title?.[locale] || item.id || item.title;
    item.errors.push(`Your Contentful space has no content type called "${item.contentType}".`);
    return;
  }

  const byId = new Map(type.fields.map((f) => [f.id, f]));
  const unknown = Object.keys(item.fields).filter((id) => !byId.has(id));
  if (unknown.length) {
    item.warnings.push(`${type.name} has no field called ${unknown.join(", ")}, so it was left out.`);
    for (const id of unknown) delete item.fields[id];
  }
  for (const [id, values] of Object.entries(item.fields)) {
    const field = byId.get(id);
    for (const [code, value] of Object.entries(values)) {
      const problem = checkValue(field, value);
      if (problem) item.errors.push(`${field.name || id}: ${problem}`);
      if (!field.localized && code !== locale) {
        delete values[code];
        item.warnings.push(`${field.name || id} is not translated in your space, so its ${code} version was left out.`);
      }
    }
  }

  item.missing = type.fields
    .filter((f) => f.required && isEmpty(item.fields[f.id]?.[locale]))
    .map((f) => f.name || f.id);

  const read = (id) => item.fields[id]?.[locale];
  const title = read(type.displayField) || read("title");
  item.title = (typeof title === "string" && title) || item.id || item.title;
  item.slug = byId.has("slug") && typeof read("slug") === "string" ? read("slug") : null;
  const section = read("section");
  item.section = Array.isArray(section) ? section.join(", ") : typeof section === "string" ? section : "";
}

function checkValue(field, v) {
  switch (field.type) {
    case "Symbol":
      if (typeof v !== "string") return "should be text.";
      return v.length > 255 ? `is ${v.length} characters long; Contentful allows 255.` : null;
    case "Text":
      return typeof v === "string" ? null : "should be text.";
    case "Integer":
      return Number.isInteger(v) ? null : "should be a whole number.";
    case "Number":
      return typeof v === "number" ? null : "should be a number.";
    case "Boolean":
      return typeof v === "boolean" ? null : "should be true or false.";
    case "Date":
      return isIsoDate(v) ? null : "should be a date such as 2026-12-15.";
    case "RichText":
      return v?.nodeType === "document" && Array.isArray(v.content) ? null : "should be Contentful rich text.";
    case "Link":
      return v?.sys?.type === "Link" && v.sys.linkType === field.linkType && v.sys.id
        ? null : `should be a link to an ${String(field.linkType).toLowerCase()}.`;
    case "Array": {
      if (!Array.isArray(v)) return "should be a list.";
      for (const i of v) {
        const problem = checkValue(field.items, i);
        if (problem) return `each item ${problem}`;
      }
      return null;
    }
    default:
      return null; // Object, Location and newer types: Contentful itself decides
  }
}
