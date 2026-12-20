// ============================================================================
// BACK OFFICE: THE /admin PAGE AND ITS API
// ----------------------------------------------------------------------------
// Served by src/pages/admin/, locally in `npm run dev` and on Vercel as a
// server function. Every other page of the site stays a static file.
//
// Needs, besides the Contentful settings the site already uses:
//   CONTENTFUL_MANAGEMENT_TOKEN  writes to Contentful
//   ADMIN_USERNAME, ADMIN_PASSWORD  the sign-in (see auth.js)
// ============================================================================

import { utimes } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { getSecret } from "astro:env/server";
import { forgetStories } from "../src/lib/content.js";
import adminPage from "./admin.html?raw";
import loginPage from "./login.html?raw";
import { credentialsFrom, isSignedIn, signIn, signOut } from "./auth.js";
import { checkFiles, describe, getStatus, importFiles, settingsFrom } from "./contentful.js";

// Vercel refuses requests over 4.5 MB before they reach this code; the page
// checks for that itself and explains. Locally the limit is higher.
const MAX_BYTES = 50 * 1024 * 1024;

const NAMES = [
  "CONTENTFUL_SPACE_ID", "CONTENTFUL_ENVIRONMENT", "CONTENTFUL_CONTENT_TYPE",
  "CONTENTFUL_DELIVERY_TOKEN", "CONTENTFUL_MANAGEMENT_TOKEN", "ADMIN_USERNAME", "ADMIN_PASSWORD",
];

const NO_STORE = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "same-origin",
};

export async function handle(request, action) {
  try {
    return await route(request, action);
  } catch (err) {
    return json(err.httpStatus || 502, { error: err.message });
  }
}

async function route(request, action) {
  const env = Object.fromEntries(NAMES.map((n) => [n, getSecret(n)]));
  const settings = settingsFrom(env);
  const credentials = credentialsFrom(env);
  // Astro only trusts the Host header for domains listed in its config, so on
  // Vercel request.url says "localhost". Read the headers the browser sent.
  const host = request.headers.get("host");
  // Cookies are only set by sign-in and sign-out, which always carry the
  // page's own address: Secure whenever the page was opened over https.
  const secure = String(request.headers.get("origin")).startsWith("https:");
  const signedIn = isSignedIn(request.headers.get("cookie"), credentials);

  if (!action) {
    if (request.method !== "GET") return json(405, { error: "Not allowed." });
    return new Response(signedIn ? adminPage : loginPage, {
      headers: { ...NO_STORE, "Content-Type": "text/html; charset=utf-8" },
    });
  }

  // Only this site's own page may call the API, so other websites open in the
  // same browser cannot use a signed-in session.
  if (request.method !== "GET" && !sameSite(request.headers.get("origin"), host)) {
    return json(403, { error: "This request did not come from the back office page." });
  }

  if (request.method === "POST" && action === "login") {
    const result = await signIn(await readJson(request, 10_000), credentials, secure);
    if (result.error) return json(result.status, { error: result.error });
    return json(200, { ok: true }, { "Set-Cookie": result.cookie });
  }

  // Everything below needs a signed-in user.
  if (!signedIn) return json(401, { error: "You are signed out. Reload this page to sign in again." });

  if (request.method === "POST" && action === "logout") {
    return json(200, { ok: true }, { "Set-Cookie": signOut(secure) });
  }
  if (request.method === "GET" && action === "status") return json(200, await getStatus(settings));

  if (request.method === "POST" && action === "check") {
    const { files } = await readUpload(request);
    const { results } = await checkFiles(files, settings);
    return json(200, { files: describe(results) });
  }

  if (request.method === "POST" && action === "import") {
    const body = await readUpload(request);
    if (!settings.token) return json(400, { error: "Add CONTENTFUL_MANAGEMENT_TOKEN first (in .env, or in Vercel's environment variables)." });
    // One line of JSON per step, so the page can show progress as it happens.
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const send = (event) => controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
        try {
          await importFiles(body, settings, send);
          send({ done: true });
        } catch (err) {
          send({ error: err.message });
        } finally {
          controller.close();
          await refreshLocalSite();
        }
      },
    });
    return new Response(stream, { headers: { ...NO_STORE, "Content-Type": "application/x-ndjson" } });
  }
  return json(404, { error: "Not found." });
}

function sameSite(origin, host) {
  try {
    return Boolean(origin && host) && new URL(origin).host === host;
  } catch {
    return false;
  }
}

// After an import, make the next page show the new stories. In `npm run dev`,
// touching the file also reloads any open page.
async function refreshLocalSite() {
  // The public pages keep stories in memory for a minute; drop that copy so
  // the import shows up on the next page this server renders.
  forgetStories();
  if (!import.meta.env.DEV) return;
  const file = fileURLToPath(new URL("../src/lib/content.js", import.meta.url));
  const now = new Date();
  await utimes(file, now, now).catch(() => {});
}

async function readJson(request, limit) {
  if (Number(request.headers.get("content-length")) > limit) throw tooLarge();
  const text = await request.text();
  if (text.length > limit) throw tooLarge();
  try {
    return JSON.parse(text);
  } catch {
    throw badRequest("The request could not be read.");
  }
}

async function readUpload(request) {
  const body = await readJson(request, MAX_BYTES);
  const ok = Array.isArray(body?.files) && body.files.every((f) => typeof f?.name === "string" && (typeof f.text === "string" || typeof f.zip === "string"));
  if (!ok || (body.keys !== undefined && !Array.isArray(body.keys))) throw badRequest("The upload could not be read.");
  return { ...body, keys: body.keys || [], publish: body.publish === true };
}

const tooLarge = () => badRequest("That is too large. Upload fewer files at once.", 413);
const badRequest = (message, httpStatus = 400) => Object.assign(new Error(message), { httpStatus });
const json = (status, data, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { ...NO_STORE, "Content-Type": "application/json; charset=utf-8", ...headers } });
