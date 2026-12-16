// ============================================================================
// BACK OFFICE: OPENING .ZIP FILES
// ----------------------------------------------------------------------------
// Reads a zip in memory and returns Map(path -> Buffer). Nothing is written to
// disk, so a file inside the zip can never land anywhere on your computer.
// ============================================================================

import { inflateRawSync } from "node:zlib";

const MAX_TOTAL = 200 * 1024 * 1024;

export function unzip(buf) {
  // The list of contents sits at the end, after an optional comment.
  let end = buf.length - 22;
  while (end >= 0 && buf.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error("This is not a valid .zip file.");

  const files = new Map();
  let total = 0;
  let at = buf.readUInt32LE(end + 16);
  for (let n = buf.readUInt16LE(end + 10); n > 0; n--) {
    if (buf.readUInt32LE(at) !== 0x02014b50) throw new Error("This .zip file is damaged.");
    const flags = buf.readUInt16LE(at + 8);
    const method = buf.readUInt16LE(at + 10);
    const size = buf.readUInt32LE(at + 20);
    const nameLength = buf.readUInt16LE(at + 28);
    const name = buf.toString("utf8", at + 46, at + 46 + nameLength);
    const local = buf.readUInt32LE(at + 42);
    at += 46 + nameLength + buf.readUInt16LE(at + 30) + buf.readUInt16LE(at + 32);

    // Folders, and the hidden extras macOS adds.
    if (name.endsWith("/") || name.split("/").some((p) => p === "__MACOSX" || p.startsWith("."))) continue;
    if (flags & 1) throw new Error("This .zip file has a password. Make one without a password.");

    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const packed = buf.subarray(start, start + size);
    let data;
    if (method === 0) data = packed;
    else if (method === 8) data = inflateRawSync(packed, { maxOutputLength: MAX_TOTAL });
    else throw new Error(`"${name}" is compressed in a way this page cannot read.`);
    total += data.length;
    if (total > MAX_TOTAL) throw new Error("This .zip file is too large once opened.");
    files.set(name, data);
  }
  return files;
}
