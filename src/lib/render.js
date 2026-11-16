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
