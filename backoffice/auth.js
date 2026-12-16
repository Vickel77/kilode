// ============================================================================
// BACK OFFICE: SIGNING IN
// ----------------------------------------------------------------------------
// The username and password come from ADMIN_USERNAME and ADMIN_PASSWORD in .env
// and are compared here, on the server; they are never sent to the browser.
// Signing in gives the browser a random session cookie that page scripts cannot
// read. Sessions end after 12 hours, when the dev server restarts, or when the
// username or password is changed.
// ============================================================================

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const COOKIE = "kilode_admin";
const HOURS = 12;
const MAX_FAILURES = 5;
const LOCK_MS = 30_000;

const sessions = new Map(); // token -> { expires, owner }
let failures = 0;
let lockedUntil = 0;

const hash = (v) => createHash("sha256").update(String(v)).digest();
const ownerOf = ({ username, password }) => hash(JSON.stringify([username, password])).toString("hex");

export function credentialsFrom(env) {
  return { username: env.ADMIN_USERNAME || "", password: env.ADMIN_PASSWORD || "" };
}
export const isConfigured = ({ username, password }) => Boolean(username && password);

function tokenIn(req) {
  for (const part of (req.headers.cookie || "").split(";")) {
    const [name, value] = part.trim().split("=");
    if (name === COOKIE) return value;
  }
  return null;
}

export function isSignedIn(req, credentials) {
  const session = sessions.get(tokenIn(req));
  return Boolean(session) && isConfigured(credentials) && session.expires > Date.now() && session.owner === ownerOf(credentials);
}

// Returns { cookie } or { status, error }.
export function signIn(body, credentials) {
  if (!isConfigured(credentials)) {
    return { status: 503, error: "Set ADMIN_USERNAME and ADMIN_PASSWORD in your .env file first." };
  }
  if (Date.now() < lockedUntil) {
    return { status: 429, error: "Too many attempts. Wait 30 seconds and try again." };
  }
  // Both are always compared, in constant time, so timing gives nothing away.
  const userOk = timingSafeEqual(hash(body?.username), hash(credentials.username));
  const passOk = timingSafeEqual(hash(body?.password), hash(credentials.password));
  if (!userOk || !passOk) {
    if (++failures >= MAX_FAILURES) {
      failures = 0;
      lockedUntil = Date.now() + LOCK_MS;
    }
    return { status: 401, error: "That username or password is not right." };
  }
  failures = 0;
  for (const [token, s] of sessions) if (s.expires <= Date.now()) sessions.delete(token);
  const token = randomBytes(32).toString("hex");
  sessions.set(token, { expires: Date.now() + HOURS * 3600_000, owner: ownerOf(credentials) });
  return { cookie: cookie(token, HOURS * 3600) };
}

export function signOut(req) {
  sessions.delete(tokenIn(req));
  return cookie("", 0);
}

const cookie = (value, maxAge) => `${COOKIE}=${value}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAge}`;
