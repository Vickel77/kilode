// ============================================================================
// BACK OFFICE: TALKING TO CONTENTFUL
// ----------------------------------------------------------------------------
// Uses the Content Management API (the one that can write). Runs only on your
// own computer, inside the dev server; the token is never sent to the browser.
// ============================================================================

import { parseFile } from "./parse.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const NEVER_SENT = new Set(["UND_ERR_CONNECT_TIMEOUT", "ENOTFOUND", "EAI_AGAIN", "ECONNREFUSED", "ENETUNREACH", "EHOSTUNREACH"]);

export function settingsFrom(env) {
  return {
    space: env.CONTENTFUL_SPACE_ID || "",
    environment: env.CONTENTFUL_ENVIRONMENT || "master",
    articleType: env.CONTENTFUL_CONTENT_TYPE || "article",
    token: env.CONTENTFUL_MANAGEMENT_TOKEN || "",
    deliveryToken: env.CONTENTFUL_DELIVERY_TOKEN || "",
  };
}

class ContentfulError extends Error {
  constructor(status, body) {
    const missing = body?.details?.errors
      ?.map((e) => e.details || `${(e.path || []).filter((p) => p !== "fields").join(" > ")}: ${e.name}`)
      .filter(Boolean);
    const known = {
      401: "Contentful did not accept the access token.",
      403: "This access token is not allowed to do that.",
      404: "Contentful could not find that. Check the space ID, the environment, and that the token can reach this space.",
      409: "Someone changed this in Contentful at the same moment. Check the files again and retry.",
    };
    super(missing?.length ? missing.join("; ") : known[status] || body?.message || `Contentful answered with error ${status}.`);
    this.status = status;
  }
}

function createApi(settings) {
  const writable = Boolean(settings.token);
  const host = writable ? "https://api.contentful.com" : "https://cdn.contentful.com";
  const base = `${host}/spaces/${encodeURIComponent(settings.space)}/environments/${encodeURIComponent(settings.environment)}`;

  return async function api(method, path, { body, bytes, version, contentType } = {}) {
    // Image files go to a separate Contentful address, as they are.
    const address = bytes ? `https://upload.contentful.com/spaces/${encodeURIComponent(settings.space)}${path}` : base + path;
    const headers = { Authorization: `Bearer ${settings.token || settings.deliveryToken}` };
    if (body) headers["Content-Type"] = "application/vnd.contentful.management.v1+json";
    if (bytes) headers["Content-Type"] = "application/octet-stream";
    if (version) headers["X-Contentful-Version"] = String(version);
    if (contentType) headers["X-Contentful-Content-Type"] = contentType;

    for (let attempt = 1; ; attempt++) {
      let res;
      try {
        res = await fetch(address, { method, headers, body: bytes || (body && JSON.stringify(body)) });
      } catch (err) {
        // Retry reads, and writes that never reached Contentful. A write that was
        // cut off halfway may have gone through, so that one is reported instead.
        if (attempt < 4 && (method === "GET" || NEVER_SENT.has(err.cause?.code))) {
          await sleep(attempt * 1000);
          continue;
        }
        throw new Error("Could not reach Contentful. Check your internet connection and try again.", { cause: err });
      }
      // Contentful allows a handful of requests per second. Wait and try again.
      if (res.status === 429 && attempt < 8) {
        const wait = Number(res.headers.get("x-contentful-ratelimit-reset")) || 1;
        await sleep(wait * 1000 + attempt * 100);
        continue;
      }
      const raw = await res.text();
      let data = null;
      try { data = raw ? JSON.parse(raw) : null; } catch { /* not JSON, e.g. a gateway error page */ }
      if (!res.ok) throw new ContentfulError(res.status, data);
      return data;
    }
  };
}

async function loadModel(api, settings) {
  const [types, locales] = await Promise.all([
    api("GET", "/content_types?limit=1000"),
    api("GET", "/locales?limit=1000"),
  ]);
  return {
    contentTypes: new Map(types.items.map((t) => [t.sys.id, {
      name: t.name,
      displayField: t.displayField,
      fields: t.fields.filter((f) => !f.omitted && !f.disabled),
    }])),
    locales: locales.items.map((l) => l.code),
    defaultLocale: locales.items.find((l) => l.default).code,
    articleType: settings.articleType,
  };
}

// What the page shows at the top: can we write, and to where?
export async function getStatus(settings) {
  const status = { space: settings.space, environment: settings.environment, connected: false, canCheck: false, error: null };
  if (!settings.space) return { ...status, error: "CONTENTFUL_SPACE_ID is missing from your .env file." };
  if (!settings.token && !settings.deliveryToken) {
    return { ...status, error: "Add CONTENTFUL_MANAGEMENT_TOKEN to your .env file." };
  }
  try {
    await loadModel(createApi(settings), settings);
    return { ...status, connected: Boolean(settings.token), canCheck: true };
  } catch (err) {
    return { ...status, error: err.message };
  }
}

// ---------------------------------------------------------------------------
// CHECKING: read every file, compare with Contentful, change nothing
// ---------------------------------------------------------------------------
export async function checkFiles(files, settings) {
  const api = createApi(settings);
  const model = await loadModel(api, settings);

  const results = files.map((f) => ({ name: f.name, ...parseFile(f, model) }));
  const all = [];
  results.forEach((file, fi) => file.items.forEach((item, ii) => {
    item.key = `${fi}:${ii}`;
    item.existing = null;
    all.push(item);
  }));

  // Two files carrying the same story: keep the first, say so on the second.
  const seen = new Map();
  for (const item of all) {
    if (!item.id || item.errors.length) continue;
    const k = `${item.kind}:${item.id}`;
    if (seen.has(k)) item.errors.push(`The same ${item.kind === "asset" ? "file" : "story"} appears earlier in this upload.`);
    else seen.set(k, item);
  }

  if (settings.token) await findExisting(api, all, model);
  return { results, all, api, model };
}

async function findExisting(api, all, model) {
  const usable = all.filter((i) => i.id && !i.errors.length);
  const lookup = async (path, param, values) => {
    const found = [];
    const unique = [...new Set(values)];
    for (let i = 0; i < unique.length; i += 50) {
      const list = encodeURIComponent(unique.slice(i, i + 50).join(","));
      const res = await api("GET", `${path}${path.includes("?") ? "&" : "?"}${param}=${list}&limit=1000`);
      found.push(...res.items);
    }
    return found;
  };

  for (const [kind, path] of [["entry", "/entries"], ["asset", "/assets"]]) {
    const items = usable.filter((i) => i.kind === kind);
    const byId = new Map((await lookup(path, "sys.id[in]", items.map((i) => i.id))).map((e) => [e.sys.id, e]));
    for (const i of items) {
      i.existing = byId.get(i.id) || null;
      // An image whose upload was cut short has no web address: send it again.
      if (kind === "asset" && i.existing && !i.existing.sys.archivedVersion && !i.existing.fields.file?.[model.defaultLocale]?.url) {
        i.redoVersion = i.existing.sys.version;
        i.existing = null;
      }
    }
  }

  // A story cannot be published while an image it uses is missing.
  const coming = new Set(usable.filter((i) => i.kind === "asset").map((i) => i.id));
  const needs = usable.filter((i) => i.kind === "entry").map((item) => [item, assetLinks(item.fields).filter((id) => !coming.has(id))]);
  const present = new Set((await lookup("/assets", "sys.id[in]", needs.flatMap(([, ids]) => ids))).map((a) => a.sys.id));
  for (const [item, ids] of needs) {
    if (ids.some((id) => !present.has(id))) {
      item.warnings.push("Uses an image that is not in this upload or in Contentful, so it can be saved as a draft but not published.");
    }
  }

  // Stories written by hand in Contentful have random IDs, so match on slug too.
  const withSlug = usable.filter((i) => i.kind === "entry" && i.slug && !i.slug.includes(","));
  for (const type of new Set(withSlug.map((i) => i.contentType))) {
    const items = withSlug.filter((i) => i.contentType === type);
    const found = await lookup(`/entries?content_type=${encodeURIComponent(type)}`, "fields.slug[in]", items.map((i) => i.slug));
    const bySlug = new Map(found.map((e) => [e.fields.slug?.[model.defaultLocale], e]));
    for (const item of items) {
      const match = bySlug.get(item.slug);
      if (!match || match.sys.id === item.id) continue;
      if (item.generatedId) {
        item.existing = match;
        item.id = match.sys.id;
      } else {
        item.warnings.push(`Another story in Contentful already uses the address "${item.slug}".`);
      }
    }
  }

  for (const item of usable) {
    if (!item.existing) continue;
    if (item.kind === "entry" && item.existing.sys.contentType.sys.id !== item.contentType) {
      item.errors.push(`Contentful already has a different kind of entry with the ID "${item.id}".`);
    } else if (item.existing.sys.archivedVersion) {
      item.errors.push("This is archived in Contentful. Unarchive it there first.");
    }
  }
}

function assetLinks(value) {
  if (value === null || typeof value !== "object") return [];
  if (value.sys?.type === "Link") return value.sys.linkType === "Asset" ? [String(value.sys.id)] : [];
  return Object.values(value).flatMap(assetLinks);
}

// The safe, small version of the results that goes to the browser.
export function describe(results) {
  return results.map((file) => ({
    name: file.name,
    error: file.error,
    notes: file.notes,
    items: file.items.map((i) => ({
      key: i.key, kind: i.kind, title: i.title, section: i.section, contentType: i.contentType,
      errors: i.errors, warnings: i.warnings, missing: i.missing || [],
      existing: i.existing ? (i.existing.sys.publishedVersion ? "published" : "draft") : null,
    })),
  }));
}

// ---------------------------------------------------------------------------
// IMPORTING
// Calls report({ key, state, message, url }) as each item moves along.
// state: working | created | updated | skipped | published | failed
// ---------------------------------------------------------------------------
export async function importFiles({ files, keys, existing, publish }, settings, report) {
  const { all, api } = await checkFiles(files, settings);
  const wanted = new Set(keys);
  const chosen = all.filter((i) => wanted.has(i.key));
  const url = (item) =>
    `https://app.contentful.com/spaces/${settings.space}/environments/${settings.environment}/${item.kind === "asset" ? "assets" : "entries"}/${item.id}`;

  const ready = [];
  for (const item of chosen) {
    if (item.errors.length) report({ key: item.key, state: "failed", message: item.errors.join(" ") });
    else ready.push(item);
  }

  // Files first, so the stories that use them can be published afterwards.
  for (const item of ready.filter((i) => i.kind === "asset")) {
    if (item.existing && (!publish || item.existing.sys.publishedVersion)) {
      report({ key: item.key, state: "skipped", message: "Already in Contentful.", url: url(item) });
      continue;
    }
    report({ key: item.key, state: "working" });
    try {
      let asset = item.existing; // an existing draft only needs publishing
      if (!asset) {
        for (const [locale, bytes] of Object.entries(item.uploads)) {
          const upload = await api("POST", "/uploads", { bytes });
          item.fields.file[locale].uploadFrom = { sys: { type: "Link", linkType: "Upload", id: upload.sys.id } };
        }
        asset = await api("PUT", `/assets/${item.id}`, { body: { fields: item.fields }, version: item.redoVersion });
        asset = await processAsset(api, asset);
      }
      if (publish) await api("PUT", `/assets/${item.id}/published`, { version: asset.sys.version });
      report({ key: item.key, state: publish ? "published" : "created", url: url(item) });
    } catch (err) {
      report({ key: item.key, state: "failed", message: err.message });
    }
  }

  // Then save every story as a draft...
  let toPublish = [];
  for (const item of ready.filter((i) => i.kind === "entry")) {
    if (item.existing && existing !== "update") {
      report({ key: item.key, state: "skipped", message: "Already in Contentful, left as it is.", url: url(item) });
      continue;
    }
    report({ key: item.key, state: "working" });
    try {
      const path = item.id ? `/entries/${item.id}` : "/entries";
      const saved = await api(item.id ? "PUT" : "POST", path, {
        contentType: item.contentType,
        version: item.existing?.sys.version,
        body: item.existing
          // Keep anything the file does not mention, such as a cover image added by hand.
          ? { metadata: item.existing.metadata, fields: mergeFields(item.existing.fields, item.fields) }
          : { fields: item.fields },
      });
      item.id = saved.sys.id;
      const state = item.existing ? "updated" : "created";
      const stillLive = item.existing?.sys.publishedVersion && !publish;
      report({
        key: item.key, state, url: url(item),
        message: stillLive ? "Saved as a pending change. The live version stays until you publish." : undefined,
      });
      if (publish) toPublish.push({ item, version: saved.sys.version });
    } catch (err) {
      report({ key: item.key, state: "failed", message: err.message });
    }
  }

  // ...and publish last. A story that links to another can only be published
  // after it, so keep going round for as long as each round makes progress.
  while (toPublish.length) {
    const blocked = [];
    for (const job of toPublish) {
      const { item, version } = job;
      try {
        await api("PUT", `/entries/${item.id}/published`, { version });
        report({ key: item.key, state: "published", url: url(item) });
      } catch (err) {
        if (err.status === 422) blocked.push({ ...job, err });
        else report({ key: item.key, state: "failed", message: `Saved as a draft, but not published. ${err.message}`, url: url(item) });
      }
    }
    if (blocked.length === toPublish.length) {
      for (const { item, err } of blocked) {
        report({ key: item.key, state: "failed", message: `Saved as a draft, but not published. ${err.message}`, url: url(item) });
      }
      break;
    }
    toPublish = blocked;
  }
}

function mergeFields(current, incoming) {
  const out = { ...current };
  for (const [id, values] of Object.entries(incoming)) out[id] = { ...out[id], ...values };
  return out;
}

// Contentful copies the file from its web address in the background.
async function processAsset(api, asset) {
  const locales = Object.keys(asset.fields.file);
  let current = asset;
  for (const locale of locales) {
    await api("PUT", `/assets/${asset.sys.id}/files/${locale}/process`, { version: current.sys.version });
    const deadline = Date.now() + 60_000;
    do {
      if (Date.now() > deadline) throw new Error("Contentful could not copy this file in time. Check that its web address still works.");
      await sleep(700);
      current = await api("GET", `/assets/${asset.sys.id}`);
    } while (!current.fields.file[locale].url);
  }
  return current;
}
