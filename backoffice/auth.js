// ============================================================================
// BACK OFFICE: SIGNING IN
// ----------------------------------------------------------------------------
// The username and password come from ADMIN_USERNAME and ADMIN_PASSWORD (in
// .env locally, and in Vercel's environment variables when deployed). They are
// compared on the server and never sent to the browser.
//
// Signing in gives the browser a signed cookie that page scripts cannot read.
// Nothing is stored on the server, which matters on Vercel: each request may
// run on a fresh copy of the code. The signature is made from the username and
// password, so changing either one signs everybody out. Sessions last 12 hours.
// ============================================================================

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "kilode_admin";
const HOURS = 12;
const MAX_FAILURES = 5;
const LOCK_MS = 30_000;

// Best effort only: on Vercel each copy of the code keeps its own count.
let failures = 0;
let lockedUntil = 0;

const hash = (v) => createHash("sha256").update(String(v ?? "")).digest();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function credentialsFrom(env) {
  return { username: env.ADMIN_USERNAME || "", password: env.ADMIN_PASSWORD || "" };
}
export const isConfigured = ({ username, password }) => Boolean(username && password);

function sign(payload, { username, password }) {
  const key = hash(`kilode-admin-session\0${username}\0${password}`);
  return createHmac("sha256", key).update(payload).digest("base64url");
}

function tokenIn(cookieHeader) {
  for (const part of (cookieHeader || "").split(";")) {
    const [name, value] = part.trim().split("=");
    if (name === COOKIE) return value;
  }
  return null;
}

export function isSignedIn(cookieHeader, credentials) {
  const [payload, signature] = String(tokenIn(cookieHeader) || "").split(".");
  if (!payload || !signature || !isConfigured(credentials)) return false;
  const expected = Buffer.from(sign(payload, credentials));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString()).expires > Date.now();
  } catch {
    return false;
  }
}

// Returns { cookie } or { status, error }.
export async function signIn(body, credentials, secure) {
  if (!isConfigured(credentials)) {
    return { status: 503, error: "Set ADMIN_USERNAME and ADMIN_PASSWORD first (in .env, or in Vercel's environment variables)." };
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
    await sleep(800); // slows down guessing
    return { status: 401, error: "That username or password is not right." };
  }
  failures = 0;
  const payload = Buffer.from(JSON.stringify({ expires: Date.now() + HOURS * 3600_000 })).toString("base64url");
  return { cookie: cookie(`${payload}.${sign(payload, credentials)}`, HOURS * 3600, secure) };
}

export const signOut = (secure) => cookie("", 0, secure);

const cookie = (value, maxAge, secure) =>
  `${COOKIE}=${value}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
