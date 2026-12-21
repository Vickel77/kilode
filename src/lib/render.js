// ============================================================================
// RENDER HELPERS
// ----------------------------------------------------------------------------
// Sample stories carry their body as an array of blocks ({type, text}).
// Contentful stories arrive with body already turned into HTML (bodyHtml).
// This helper gives every page one function, storyBodyHtml(story), that
// returns finished HTML either way.
// ============================================================================

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Turn the sample body blocks into HTML that matches the Kilode article style.
function blocksToHtml(blocks) {
  return blocks
    .map((b) => {
      if (b.type === "h2") return `<h2>${esc(b.text)}</h2>`;
      if (b.type === "quote") return `<blockquote>${esc(b.text)}</blockquote>`;
      return `<p>${esc(b.text)}</p>`;
    })
    .join("\n");
}

export function storyBodyHtml(story) {
  if (story.bodyHtml) return story.bodyHtml; // Contentful path
  if (Array.isArray(story.body)) return blocksToHtml(story.body); // sample path
  return "";
}

// ---------------------------------------------------------------------------
// COVER IMAGES
// Contentful stories may have a cover image; sample stories never do and keep
// their gradient placeholder (the "p1".."p6" classes).
// ---------------------------------------------------------------------------

// A resized, compressed URL from Contentful's Images API.
export function imageUrl(image, width = 1200) {
  if (!image?.url) return null;
  const resizable =
    image.url.includes("images.ctfassets.net") && !/svg|gif/.test(image.type || "");
  return resizable ? `${image.url}?w=${width}&fm=webp&q=72` : image.url;
}

// The picture for a cover block: the cover image, or for a video story with
// no cover image, its YouTube thumbnail.
function coverPicture(story, width) {
  const url = imageUrl(story?.image, width);
  if (url) return { url, size: "cover" };
  // YouTube thumbnails come letterboxed (4:3 with black bars), so they are
  // zoomed just enough to hide the bars in the site's 16:9, 16:10 and 3:2 boxes.
  if (story?.video?.thumb) return { url: story.video.thumb, size: "auto 135%" };
  return null;
}

// Inline style for a cover block. The picture is passed as --img and drawn by
// the .cover class (public/kilode.css) on top of a faint Kilode "K", which
// shows while the picture loads, or if it never does.
export function coverStyle(story, width = 800) {
  const pic = coverPicture(story, width);
  if (!pic) return undefined;
  return `--img:url('${pic.url.replace(/'/g, "%27")}');--img-size:${pic.size}`;
}

// Extra classes: "cover" when there is a picture, "has-video" (play badge).
export function coverClass(story) {
  return (coverPicture(story, 800) ? " cover" : "") + (story?.video ? " has-video" : "");
}

// Accessibility attributes for the image block.
export function coverAttrs(story) {
  if (story?.image) return { role: "img", "aria-label": story.image.alt || story.hed };
  if (story?.video?.thumb) return { role: "img", "aria-label": `Video: ${story.hed}` };
  return { "aria-hidden": "true" };
}
