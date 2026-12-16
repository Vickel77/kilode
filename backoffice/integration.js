// ============================================================================
// BACK OFFICE: THE /admin PAGE
// ----------------------------------------------------------------------------
// Adds http://localhost:4321/admin to `npm run dev`, and ONLY there. The built
// site is static and contains no trace of it, so there is nothing to attack on
// the public site, and the Contentful write token stays here. Opening it needs
// the username and password from .env; see auth.js.
// ============================================================================

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { loadEnv } from "vite";
import { credentialsFrom, isSignedIn, signIn, signOut } from "./auth.js";
import { checkFiles, describe, getStatus, importFiles, settingsFrom } from "./contentful.js";

const PAGE = new URL("./admin.html", import.meta.url);
const LOGIN = new URL("./login.html", import.meta.url);
const CONTENT = fileURLToPath(new URL("../src/lib/content.js", import.meta.url));
const MAX_BYTES = 50 * 1024 * 1024;

export default function backOffice() {
  let root;
  return {
    name: "kilode-back-office",
    hooks: {
      "astro:config:setup": ({ config }) => {
        root = fileURLToPath(config.root);
      },
      "astro:server:setup": ({ server }) => {
        server.middlewares.use((req, res, next) => {
          const path = req.url.split("?")[0].replace(/\/$/, "");
          if (path !== "/admin" && !path.startsWith("/admin/")) return next();
          const env = loadEnv("development", root, ["CONTENTFUL_", "ADMIN_"]);
          handle(req, res, path, env, server).catch((err) => {
            if (res.headersSent) res.end(JSON.stringify({ error: err.message }) + "\n");
            else sendJson(res, err.httpStatus || 502, { error: err.message });
          });
        });
      },
    },
  };
}

async function handle(req, res, path, env, server) {
  const settings = settingsFrom(env);
  const credentials = credentialsFrom(env);
  if (!isLocal(req)) return sendJson(res, 403, { error: "The back office only opens on the computer it runs on." });

  const signedIn = isSignedIn(req, credentials);
  if (req.method === "GET" && path === "/admin") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Frame-Options": "DENY" });
    return res.end(await readFile(signedIn ? PAGE : LOGIN));
  }
  if (req.method === "POST" && path === "/admin/api/login") {
    const result = signIn(await readJson(req, 10_000), credentials);
    if (result.error) return sendJson(res, result.status, { error: result.error });
    res.setHeader("Set-Cookie", result.cookie);
    return sendJson(res, 200, { ok: true });
  }

  // Everything below needs a signed-in user.
  if (!signedIn) return sendJson(res, 401, { error: "You are signed out. Reload this page to sign in again." });

  if (req.method === "POST" && path === "/admin/api/logout") {
    res.setHeader("Set-Cookie", signOut(req));
    return sendJson(res, 200, { ok: true });
  }
  if (req.method === "GET" && path === "/admin/api/status") return sendJson(res, 200, await getStatus(settings));

  if (req.method === "POST" && path === "/admin/api/check") {
    const { files } = await readUpload(req);
    const { results } = await checkFiles(files, settings);
    return sendJson(res, 200, { files: describe(results) });
  }

  if (req.method === "POST" && path === "/admin/api/import") {
    const body = await readUpload(req);
    if (!settings.token) return sendJson(res, 400, { error: "Add CONTENTFUL_MANAGEMENT_TOKEN to your .env file first." });
    // One line of JSON per step, so the page can show progress as it happens.
    res.writeHead(200, { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" });
    try {
      await importFiles(body, settings, (event) => res.write(JSON.stringify(event) + "\n"));
      res.write(JSON.stringify({ done: true }) + "\n");
    } finally {
      // The site loads its stories once; nudge it so the new ones show up.
      server.watcher.emit("change", CONTENT);
    }
    return res.end();
  }
  return sendJson(res, 404, { error: "Not found." });
}

// Only this computer, and only this page: refuses other devices on the network
// (`astro dev --host`) and other websites open in the same browser.
function isLocal(req) {
  const address = req.socket.remoteAddress || "";
  if (!/^(127\.|::1$|::ffff:127\.)/.test(address)) return false;
  if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host || "")) return false;
  return req.method === "GET" || req.headers.origin === `http://${req.headers.host}`;
}

async function readJson(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw badRequest("That is too large. Upload fewer files at once.", 413);
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw badRequest("The request could not be read.");
  }
}

async function readUpload(req) {
  const body = await readJson(req, MAX_BYTES);
  const ok = Array.isArray(body?.files) && body.files.every((f) => typeof f?.name === "string" && (typeof f.text === "string" || typeof f.zip === "string"));
  if (!ok || (body.keys !== undefined && !Array.isArray(body.keys))) throw badRequest("The upload could not be read.");
  return { ...body, keys: body.keys || [], publish: body.publish === true };
}

function badRequest(message, httpStatus = 400) {
  return Object.assign(new Error(message), { httpStatus });
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}
