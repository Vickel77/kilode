// ============================================================================
// SECTIONS
// ----------------------------------------------------------------------------
// The one place the site's sections are defined. Add, rename or reorder a
// section here and it appears everywhere at once: the top menu, the mobile
// drawer, the footer, the home page, and its own section page.
//
//   id     the short word used in web addresses, e.g. "sports" -> /section/sports/
//   name   what readers see
//   intro  the line under the section heading
//   gold   true gives the section the church gold accent instead of oxblood
//   color  the section's tile colour in the Top stories reel on the home page
//          (a hex colour with good contrast against white text)
//
// In Contentful, the Section field value must match a name below (for example
// "Business & Finance"). Matching ignores capital letters.
// ============================================================================

export const SECTIONS = [
  {
    "id": "news",
    "name": "News",
    "intro": "Everyday news from Nigeria and beyond. The stories that reach the street.",
    "gold": false,
    "color": "#8A2B1E"
  },
  {
    "id": "politics",
    "name": "Politics",
    "intro": "Government, lawmaking and elections, explained plainly. What was decided, who decided it, and what it means at your door.",
    "gold": false,
    "color": "#3B3F8F"
  },
  {
    "id": "business",
    "name": "Business & Finance",
    "intro": "Money, markets and work. The numbers behind prices, pay and the businesses around you, in plain words.",
    "gold": false,
    "color": "#1B5E43"
  },
  {
    "id": "world",
    "name": "World",
    "intro": "Nigeria in the world, and the world as it reaches Nigeria. The diaspora, migration, markets, and the decisions abroad that land at home.",
    "gold": false,
    "color": "#1F6F7A"
  },
  {
    "id": "sports",
    "name": "Sports",
    "intro": "Football, athletics and the games that fill Nigerian evenings, from the top flight to the school field.",
    "gold": false,
    "color": "#B24A12"
  },
  {
    "id": "lifestyle",
    "name": "Lifestyle",
    "intro": "Faith, family and money at home. Practical ideas for living well in a busy city, without the gossip.",
    "gold": false,
    "color": "#7A3E6B"
  },
  {
    "id": "church",
    "name": "Church",
    "intro": "Gospel news, ministry, and the life of the church in Nigeria. Reported with care and respect.",
    "gold": true,
    "color": "#8F6A18"
  }
];

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((s) => [s.id, s]));

// Turn whatever is typed in Contentful's Section field into a section id.
// Returns null when the value matches no section.
export function findSectionId(value) {
  const v = String(value || "").trim().toLowerCase();
  if (!v) return null;
  if (SECTION_BY_ID[v]) return v;
  const byName = SECTIONS.find((s) => s.name.toLowerCase() === v);
  if (byName) return byName.id;
  if (v.startsWith("business") || v === "finance") return "business";
  return null;
}

// Same, but falls back to "news" for anything unknown.
export function sectionId(value) {
  return findSectionId(value) || "news";
}
