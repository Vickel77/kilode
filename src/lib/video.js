// ============================================================================
// VIDEO
// ----------------------------------------------------------------------------
// Turns whatever an editor pastes into a normalised video object, and renders
// it as a fast, privacy-friendly player.
//
// Understood:
//   YouTube  watch?v=, youtu.be/, /embed/, /shorts/, /live/, m. and music.
//            links, with an optional start time (t=90, t=1m30s, start=90)
//   Vimeo    vimeo.com/123456, vimeo.com/123456/abcdef (unlisted),
//            player.vimeo.com/video/123456?h=abcdef
//   Files    a video uploaded to Contentful, or any direct .mp4/.webm/.mov link
//
// The player is a "facade": readers first see the thumbnail and a play button.
// YouTube's heavy player (and its cookies) only load when someone presses play,
// so pages stay fast and nothing is tracked until then. YouTube embeds use
// youtube-nocookie.com.
// ============================================================================

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// "90", "90s", "1m30s", "1h2m3s" -> seconds
function parseTime(t) {
  if (!t) return 0;
  if (/^\d+$/.test(t)) return Number(t);
  const m = String(t).match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (!m) return 0;
  return (Number(m[1]) || 0) * 3600 + (Number(m[2]) || 0) * 60 + (Number(m[3]) || 0);
}

const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const FILE_EXT = /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i;

export function parseVideoUrl(input) {
  const raw = String(input ?? "").trim();
  if (!raw) return null;
  let u;
  try {
    u = new URL(/^\/\//.test(raw) ? "https:" + raw : /^https?:/i.test(raw) ? raw : "https://" + raw);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www|m|music)\./, "");
  const parts = u.pathname.split("/").filter(Boolean);
  const start = parseTime(u.searchParams.get("t") || u.searchParams.get("start") || (u.hash.match(/t=([\dhms]+)/) || [])[1]);

  // --- YouTube ---
  if (host === "youtu.be" || host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
    let id = null;
    let vertical = false;
    if (host === "youtu.be") id = parts[0];
    else if (parts[0] === "watch") id = u.searchParams.get("v");
    else if (["embed", "v", "live", "e"].includes(parts[0])) id = parts[1];
    else if (parts[0] === "shorts") { id = parts[1]; vertical = true; }
    else id = u.searchParams.get("v");
    if (!id || !YT_ID.test(id)) return null;
    return {
      provider: "youtube",
      id,
      start,
      vertical,
      url: `https://www.youtube.com/watch?v=${id}${start ? `&t=${start}s` : ""}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1${start ? `&start=${start}` : ""}`,
      // hqdefault always exists; maxresdefault does not for every video.
      thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      thumbLarge: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
    };
  }

  // --- Vimeo ---
  if (host.endsWith("vimeo.com")) {
    const idx = parts.findIndex((p) => /^\d+$/.test(p));
    if (idx === -1) return null;
    const id = parts[idx];
    const hash = u.searchParams.get("h") || (parts[idx + 1] && /^[a-f0-9]+$/i.test(parts[idx + 1]) ? parts[idx + 1] : "");
    return {
      provider: "vimeo",
      id,
      start,
      vertical: false,
      url: `https://vimeo.com/${id}${hash ? "/" + hash : ""}`,
      embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1${hash ? `&h=${hash}` : ""}${start ? `#t=${start}s` : ""}`,
      // Vimeo has no predictable thumbnail URL; the story's cover image is used.
      thumb: null,
      thumbLarge: null,
    };
  }

  // --- Direct file link ---
  if (FILE_EXT.test(u.pathname)) {
    return { provider: "file", id: null, start, vertical: false, url: u.href, embedUrl: u.href, thumb: null, thumbLarge: null, mime: "" };
  }
  return null;
}

// A video uploaded to Contentful's media library.
export function videoFromAsset(asset) {
  const file = asset?.fields?.file;
  if (!file?.url || !String(file.contentType || "").startsWith("video/")) return null;
  const url = file.url.startsWith("//") ? "https:" + file.url : file.url;
  return {
    provider: "file", id: null, start: 0, vertical: false,
    url, embedUrl: url, thumb: null, thumbLarge: null, mime: file.contentType,
    title: asset.fields.title || "",
  };
}

// Accepts a URL string, a Contentful asset, or an already-parsed video.
export function toVideo(value) {
  if (!value) return null;
  if (typeof value === "string") return parseVideoUrl(value);
  if (value.provider) return value;
  if (value.sys && value.fields) return videoFromAsset(value);
  return null;
}

// The best still image for a story: its cover, else the video's thumbnail.
export function posterFor(video, image) {
  return image?.url || video?.thumbLarge || video?.thumb || null;
}

// ---------------------------------------------------------------------------
// The player markup. Works as plain HTML so it can be used both by Astro
// pages and inside rich-text bodies. The click-to-play behaviour lives in a
// small script in src/layouts/Kilode.astro.
//   poster   image URL shown before play (optional)
//   title    accessible name, e.g. the headline
//   caption  text under the player (optional)
// ---------------------------------------------------------------------------
export function videoPlayerHtml(video, { poster, title = "Video", caption = "" } = {}) {
  if (!video) return "";
  const cls = `vplayer${video.vertical ? " vertical" : ""}`;
  const cap = caption ? `<figcaption>${esc(caption)}</figcaption>` : "";

  if (video.provider === "file") {
    return `<figure class="${cls}"><div class="vframe"><video src="${esc(video.url)}" controls playsinline preload="metadata"${
      poster ? ` poster="${esc(poster)}"` : ""
    }></video></div>${cap}</figure>`;
  }

  const img = poster || video.thumbLarge || video.thumb;
  // maxresdefault 404s for some videos (YouTube serves a grey 120px image);
  // fall back to hqdefault, which always exists.
  const fallback = video.provider === "youtube" && img === video.thumbLarge
    ? ` onload="if(this.naturalWidth<200)this.src='${esc(video.thumb)}'" onerror="this.src='${esc(video.thumb)}'"`
    : "";
  const providerName = video.provider === "youtube" ? "YouTube" : "Vimeo";
  return `<figure class="${cls}"><div class="vframe">
<button type="button" class="vplay" data-embed="${esc(video.embedUrl)}" data-title="${esc(title)}" aria-label="Play video: ${esc(title)}">${
    img ? `<img src="${esc(img)}" alt="" loading="lazy" decoding="async"${fallback}>` : ""
  }<span class="vplay-btn" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span><span class="vplay-src">${providerName}</span></button>
<noscript><a href="${esc(video.url)}">Watch on ${providerName}</a></noscript>
</div>${cap}</figure>`;
}
