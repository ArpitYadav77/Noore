import type { Palette, SceneConfig, SceneKind, Template, TemplateCategory } from "./types";

/**
 * The template catalogue: pure data, no React. The artwork for each id lives in
 * src/video/templates/<id>.tsx and is wired up in src/video/templates/index.ts.
 */
const p = (id: string, name: string, colours: string): Palette => {
  const [bg, bg2, surface, ink, muted, accent, accent2, accent3] = colours.split(" ").map((c) => `#${c}`);
  return { id, name, bg, bg2, surface, ink, muted, accent, accent2, accent3 };
};
const scenes = (spec: string): SceneConfig[] =>
  spec.split(" ").map((s) => { const [kind, seconds] = s.split(":"); return { kind: kind as SceneKind, seconds: Number(seconds) }; });

const FULL = { align: false, particles: true, ornaments: true, photo: true };

export const categories: TemplateCategory[] = ["Royal", "Traditional", "Minimal", "Floral", "Modern", "Destination", "Cinematic", "Spiritual"];

export const templates: Template[] = [
  {
    id: "royal-maharaja", name: "Royal Maharaja", tagline: "Palace doors open on your names",
    description: "Two carved doors swing back to reveal a lamplit durbar hall. Burgundy, old gold and a cusped arch frame every scene, with chandeliers swaying overhead.",
    categories: ["Royal", "Traditional"], featured: true, motion: "Opening palace doors, swaying chandeliers, drifting gold dust",
    palettes: [p("burgundy", "Durbar Burgundy", "3a0b16 5c1424 4a101d fbeed6 dcbf9a d9ab55 f3d79a 8c2a35"), p("emerald", "Emerald Court", "07281f 0f4132 0b3227 f8f0da c5cfae d5ad58 f2dc9f 1f6b50"), p("sapphire", "Sapphire Court", "0e1938 1b2d5c 142247 f6eeda bcc3d8 d6b063 f4dda3 33508f")],
    fonts: { id: "template", name: "Template default", display: "cinzel-decorative", body: "cormorant" },
    scenes: scenes("opening:5 couple:5 family:5.5 portrait:4 events:2.5 venue:5 closing:4.5"), eventsPerScene: 3, defaultMusic: "shehnai-courtyard", supports: FULL,
  },
  {
    id: "floral-elegance", name: "Floral Elegance", tagline: "Garden roses blooming on cream paper",
    description: "Full-blown roses and trailing leaves open across cream paper while petals drift past. The bouquet moves to a new corner in every scene, so the page never feels repeated.",
    categories: ["Floral"], featured: true, motion: "Blooming roses, falling petals, handwritten names",
    palettes: [p("blush", "Blush & Cream", "fbf4ea f6e4da fffaf3 4c2f33 8e6a68 b8505f e9a5a0 7d8f6a"), p("apricot", "Apricot Sun", "fdf4e3 fae2c4 fffaf0 4d3320 90704f d4743a f4b57d 7f8c56"), p("wine", "Wine & Sage", "f5efe6 e6ddcf fbf7f0 3b2226 7c625f 7c2440 bf6c7d 6f8470")],
    fonts: { id: "template", name: "Template default", display: "cormorant", body: "cormorant", script: "great-vibes" },
    scenes: scenes("opening:4.5 couple:5 portrait:4 family:5.5 events:2.5 venue:5 closing:4.5"), eventsPerScene: 3, defaultMusic: "santoor-garden", supports: { ...FULL, align: false },
  },
  {
    id: "traditional-sanskar", name: "Traditional Sanskar", tagline: "Marigolds, mango leaves and a full kalash",
    description: "A mandap doorway dressed the way families do it: a marigold toran, a brass kalash and a rangoli drawn petal by petal on a turmeric ground.",
    categories: ["Traditional", "Spiritual"], motion: "Swinging toran, self-drawing rangoli, flickering diyas",
    palettes: [p("haldi", "Haldi & Kumkum", "f6c244 f09a24 fff1c9 6d1414 9a4a1c b3201f e4571b 2f6b3a"), p("kumkum", "Kumkum Red", "8f1519 6d0c14 a82022 fff0cf f4c79a f7b731 ff8a2b 3f7d44"), p("leaf", "Banana Leaf", "f8efd2 e9dbab fffaea 1f4527 5f7040 c2341d ef8d22 3b7a40")],
    fonts: { id: "template", name: "Template default", display: "rozha", body: "mukta" },
    scenes: scenes("opening:4.5 family:5.5 couple:5 portrait:4 events:2.5 venue:5 closing:4.5"), eventsPerScene: 4, defaultMusic: "shehnai-courtyard", supports: FULL,
  },
  {
    id: "minimal-luxury", name: "Minimal Luxury", tagline: "One hairline, two initials, a lot of air",
    description: "Heavy cotton-paper restraint. Oversized cropped initials, a single gold rule that travels from scene to scene, and nothing on the page that does not need to be there.",
    categories: ["Minimal", "Modern"], featured: true, motion: "A travelling gold rule and slow cropped initials",
    palettes: [p("ivory", "Ivory & Champagne", "f7f2e8 ece3d2 fdfaf4 2a2622 857a6c b08d4c d8c092 cfc4b0"), p("charcoal", "Charcoal & Gold", "1d1c1b 2a2826 262422 f3ecdf a69c8d c9a566 7f6a42 3a3733"), p("sage", "Muted Sage", "dfe3d6 cfd6c4 ebeee4 272e25 69735f 7d6a3a a8ae94 bcc5af")],
    fonts: { id: "template", name: "Template default", display: "italiana", body: "jost" },
    scenes: scenes("opening:4 couple:5 portrait:4 family:5 events:2.5 venue:5 closing:4"), eventsPerScene: 4, defaultMusic: "piano-vows", supports: { align: true, particles: false, ornaments: true, photo: true },
  },
  {
    id: "mughal-heritage", name: "Mughal Heritage", tagline: "Pietra dura flowers set in white marble",
    description: "Jewel-toned blossoms inlaid into white marble, bordered by carved jaali screens. Light passes through the lattice as the frame turns from chapter to chapter.",
    categories: ["Royal", "Traditional"], motion: "Inlay flowers assembling, light moving through jaali",
    palettes: [p("marble", "Marble & Jade", "f4efe6 e2dacb fbf8f1 21392f 6d7a6b 1f6b55 b5452f c39a4a"), p("sandstone", "Red Sandstone", "a4472f 833321 b2553a fff1dc f3cda6 f5d9a0 e9e0cc 5f2015"), p("lapis", "Marble & Lapis", "f1eee8 dcd8d0 faf8f4 1a2c4f 66718a 234a8c a83a4c c09a4c")],
    fonts: { id: "template", name: "Template default", display: "marcellus", body: "cormorant" },
    scenes: scenes("opening:4.5 couple:5 family:5.5 portrait:4 events:2.5 venue:5 closing:4.5"), eventsPerScene: 3, defaultMusic: "morning-raga", supports: FULL,
  },
  {
    id: "midnight-royale", name: "Midnight Royale", tagline: "Sky lanterns over a lake palace",
    description: "A white palace glows across dark water. Lanterns rise, windows light one after another, and the moon crosses the sky from the first scene to the last.",
    categories: ["Royal", "Destination", "Cinematic"], featured: true, isNew: true, motion: "Rising lanterns, lit windows, rippling reflections",
    palettes: [p("midnight", "Midnight Blue", "0a1330 1d2c5e 14204a f8efdc aab4d2 f0c777 ff9d4d 3a4f92"), p("plum", "Plum Dusk", "1f0f2b 4b2350 301a3e fbeee0 cbb0cb f2c27a ff9563 7a4176"), p("teal", "Deep Teal", "062327 11474c 0b3338 f5f0dd a5c2bf ecc677 ffa257 2c777a")],
    fonts: { id: "template", name: "Template default", display: "cinzel", body: "cormorant" },
    scenes: scenes("opening:5 couple:5 portrait:4 family:5.5 events:2.5 venue:5 closing:5"), eventsPerScene: 3, defaultMusic: "starlit-ambient", supports: FULL,
  },
  {
    id: "bohemian-bliss", name: "Bohemian Bliss", tagline: "Terracotta arches and pampas in the breeze",
    description: "Cut-paper arches, a clay sun and tall pampas grass. Warm, handmade and unhurried, for a wedding with bare feet and good food.",
    categories: ["Modern", "Floral"], motion: "Stacking paper arches, swaying pampas, rising sun",
    palettes: [p("terracotta", "Terracotta", "f3e5d3 e8cdb0 faf1e4 4a2a1d 8c6450 b9603c d99a6c 8a8f6b"), p("olive", "Olive Grove", "eee8d5 d9d3b2 f7f3e6 35361f 77765a 77803f c79a55 b5653c"), p("dusk", "Desert Dusk", "eed6cb d8a79b f8e8e0 45232d 8a5b60 9c4a50 d98a6a 6d6480")],
    fonts: { id: "template", name: "Template default", display: "yeseva", body: "josefin" },
    scenes: scenes("opening:4.5 couple:5 portrait:4 family:5 events:2.5 venue:5 closing:4.5"), eventsPerScene: 3, defaultMusic: "santoor-garden", supports: FULL,
  },
  {
    id: "lavender-dreams", name: "Lavender Dreams", tagline: "Rows of lavender under a slow dawn",
    description: "Lavender rows run to soft hills while the sky warms behind them. Butterflies cross the page and the stems lean as if someone just walked past.",
    categories: ["Floral", "Destination"], motion: "Swaying lavender, drifting butterflies, slow dawn",
    palettes: [p("lavender", "Lavender Dawn", "efe8f3 f7ddd0 faf6fb 3f3155 7d6f92 7a5fa3 b49ccf 7f946f"), p("bluebell", "Bluebell", "e4ebf5 f3e6d8 f6f9fc 26365a 6a7a9b 4c68a8 95aedb 789479"), p("heather", "Heather Rose", "f5e6ea fbe5cd fdf6f6 532d40 936b7c a8527a d99ab5 84906a")],
    fonts: { id: "template", name: "Template default", display: "quicksand", body: "quicksand", script: "parisienne" },
    scenes: scenes("opening:4.5 couple:5 portrait:4 family:5 events:2.5 venue:5 closing:4.5"), eventsPerScene: 3, defaultMusic: "santoor-garden", supports: FULL,
  },
  {
    id: "cinematic-love", name: "Cinematic Love", tagline: "Your wedding, given a title sequence",
    description: "Letterboxed frames, anamorphic flares and chapter cards. Your names arrive like a film title and your families take the opening credits. Best with a photograph.",
    categories: ["Cinematic", "Modern"], featured: true, isNew: true, motion: "Letterbox reveals, lens flares, slow push-ins",
    palettes: [p("noir", "Warm Noir", "0c0a09 241a15 171210 f5ede2 a3968a e0a869 c2542d 47362b"), p("teal-orange", "Teal & Amber", "07141a 12343d 0d2129 f3eee4 93aab0 f0a35c 2f8a93 1b4b56"), p("rouge", "Velvet Rouge", "14060a 3d0f1b 220a11 f8ebe6 b8979a e8b88a a8233c 5a1a29")],
    fonts: { id: "template", name: "Template default", display: "oswald", body: "jost", script: "playfair" },
    scenes: scenes("opening:4.5 portrait:4.5 couple:5 family:5 events:2.5 venue:5 closing:5"), eventsPerScene: 1, defaultMusic: "piano-vows", supports: { align: false, particles: true, ornaments: true, photo: true },
  },
  {
    id: "rajasthani-royalty", name: "Rajasthani Royalty", tagline: "An elephant baraat through the pink city",
    description: "A caparisoned elephant leads the baraat past rows of jharokha windows and out into the dunes. Bandhani dots and bright mirrorwork borders keep the beat.",
    categories: ["Royal", "Traditional", "Destination"], motion: "Walking elephant procession, unfurling bandhani",
    palettes: [p("jaipur", "Jaipur Pink", "f2b8a0 e58a76 fdeedd 5d1530 9a4a4f b3264f f0962e 1f7a74"), p("jodhpur", "Jodhpur Blue", "9cc3df 5d94c4 f3f6f2 15305c 46688f 1d4f91 ee8f2d c3335a"), p("jaisalmer", "Jaisalmer Gold", "f5d08a e6a54c fff3d8 5c2a12 94602f b0441f e47f1f 27706b")],
    fonts: { id: "template", name: "Template default", display: "yatra", body: "mukta" },
    scenes: scenes("opening:5 couple:5 family:5.5 portrait:4 events:2.5 venue:5 closing:5"), eventsPerScene: 3, defaultMusic: "baraat-lights", supports: FULL,
  },
  {
    id: "rose-gold-romance", name: "Rose Gold Romance", tagline: "Two rings, drawn in one continuous line",
    description: "Folds of blush satin and a pair of rose-gold rings that trace themselves, meet and interlock. Every scene is composed inside their circle.",
    categories: ["Modern", "Minimal"], motion: "Rings tracing and interlocking, satin in slow motion",
    palettes: [p("rose", "Rose Gold", "f6dfd9 e9bfb6 fdf1ed 5a2f33 976a6a b76e5d e3ab98 fff6f1"), p("champagne", "Champagne", "f3e7d3 e0c9a3 fcf6eb 46351f 88714f ad8442 dfc288 fffaf0"), p("mulberry", "Mulberry Satin", "4a1a30 74304c 5a2039 fdeee8 dbb0b4 e6a895 f6cdbb 8f4562")],
    fonts: { id: "template", name: "Template default", display: "poiret", body: "jost", script: "allura" },
    scenes: scenes("opening:4.5 couple:5 portrait:4 family:5 events:2.5 venue:5 closing:4.5"), eventsPerScene: 3, defaultMusic: "piano-vows", supports: FULL,
  },
  {
    id: "black-tie-affair", name: "Black Tie Affair", tagline: "The invitation wears a tuxedo",
    description: "Satin lapels part, the bow tie settles, and your invitation is printed on the shirt front. Dry, sharp and formal, with a pocket square for colour.",
    categories: ["Modern", "Minimal"], isNew: true, motion: "Parting lapels, a turning bow tie, typeset lines",
    palettes: [p("tuxedo", "Classic Tuxedo", "121212 2a2a2b f7f5f1 171717 6f6b66 171717 8d1c2c c7a566"), p("midnight-tux", "Midnight Tuxedo", "0d1530 22305c f6f6f3 111a36 666d80 111a36 b18a3e 8c97b8"), p("ivory-dinner", "Bottle Green", "0c2a21 1d4a3b f8f4ea 0f2c23 68746b 0f2c23 a63f2d cdaa62")],
    fonts: { id: "template", name: "Template default", display: "bodoni", body: "jost" },
    scenes: scenes("opening:4.5 couple:5 family:5 portrait:4 events:2.5 venue:5 closing:4.5"), eventsPerScene: 3, defaultMusic: "piano-vows", supports: { ...FULL, particles: false },
  },
  {
    id: "peacock-paradise", name: "Peacock Paradise", tagline: "A full train of feathers, unfurled",
    description: "A peacock turns and opens its train feather by feather until it fills the frame, and each eye becomes part of the border around your story.",
    categories: ["Traditional", "Royal", "Floral"], motion: "Feathers fanning open, shimmering eyes",
    palettes: [p("teal", "Peacock Teal", "06343b 0d5560 08434b fbf1d8 a7cfc4 e2b552 1fa79a 2b4fb0"), p("ivory", "Ivory & Teal", "f7f0df e9ddc0 fffaee 0c3d45 5c7a78 0f7a7c c9973a 2a4fa5"), p("indigo", "Indigo Night", "17164a 2b2a78 1f1e5c fbf0dc b9b6e0 e8bb5e 2fa6a8 7447b8")],
    fonts: { id: "template", name: "Template default", display: "philosopher", body: "cormorant" },
    scenes: scenes("opening:5 couple:5 family:5 portrait:4 events:2.5 venue:5 closing:4.5"), eventsPerScene: 3, defaultMusic: "morning-raga", supports: FULL,
  },
  {
    id: "garden-romance", name: "Garden Romance", tagline: "A leafy arbour strung with lights",
    description: "Ivy climbs a garden arbour as warm bulbs flicker on. Set at the hour after sunset, when everyone has found a drink and nobody wants to go in.",
    categories: ["Floral", "Destination"], motion: "Climbing ivy, string lights, fireflies",
    palettes: [p("evening", "Garden Evening", "20362b 34543f 2a4537 fbf5e2 b9cbb0 f3cf83 7fa06a f2b8a8"), p("daylight", "Morning Garden", "eef0e0 d3dfc2 fafaf0 2c402c 6c7f62 55783f 9dba7e d98a7e"), p("orchard", "Orchard Dusk", "4a2b30 7a4a45 5a353a fdf1e1 dcbdaa f7c987 a5a565 f0a58f")],
    fonts: { id: "template", name: "Template default", display: "playfair", body: "cormorant" },
    scenes: scenes("opening:4.5 couple:5 portrait:4 family:5 events:2.5 venue:5 closing:4.5"), eventsPerScene: 3, defaultMusic: "santoor-garden", supports: FULL,
  },
  {
    id: "mughal-garden", name: "Mughal Garden", tagline: "Fountains, cypress and a pavilion at dawn",
    description: "A charbagh in perfect symmetry. The camera glides up the water channel between cypress trees towards a pavilion that catches the first light.",
    categories: ["Royal", "Destination", "Floral"], motion: "A glide up the water channel, playing fountains",
    palettes: [p("dawn", "First Light", "f9dcc0 f3b79a fff5e6 3c3a2a 7d6f58 a8623c 5f8a5e 6fb0b0"), p("noon", "Clear Noon", "d8e9e6 a9d0cf fbfaf0 1f3f3c 5e7d78 b07c34 4d8054 4fa3b0"), p("violet", "Violet Hour", "d9c7e0 e9a9a4 fbf1f0 36254a 7c668a 8d4f78 54775f 7b8fc7")],
    fonts: { id: "template", name: "Template default", display: "forum", body: "cormorant" },
    scenes: scenes("opening:5 couple:5 family:5 events:2.5 portrait:4 venue:5 closing:4.5"), eventsPerScene: 3, defaultMusic: "morning-raga", supports: FULL,
  },
  {
    id: "modern-geometry", name: "Modern Geometry", tagline: "A Mumbai art-deco tile set, in motion",
    description: "Quarter circles, stairs and sunbursts slide and lock like floor tiles. Big left-aligned type and flat colour for couples who already have opinions about chairs.",
    categories: ["Modern", "Minimal"], featured: true, isNew: true, motion: "Rotating tiles that re-pattern in every scene",
    palettes: [p("bombay", "Bombay Deco", "f4ead7 e9d9bb fff9ec 1d2340 6b6a78 d8452e f0a92c 1f6f6b"), p("monsoon", "Monsoon", "e6ece9 cbd9d5 f7faf8 14303a 5c747b 0f6b78 f2b544 e2674a"), p("ink", "After Dark", "161a30 252b4d 1e2440 f8efdd a9abc4 f1a83b e2553d 3aa39b")],
    fonts: { id: "template", name: "Template default", display: "syne", body: "jost" },
    scenes: scenes("opening:4 couple:4.5 portrait:4 family:5 events:2.5 venue:5 closing:4"), eventsPerScene: 4, defaultMusic: "baraat-lights", supports: { align: true, particles: false, ornaments: true, photo: true },
  },
  {
    id: "destination-dreams", name: "Destination Dreams", tagline: "Boarding passes for the whole family",
    description: "A paper plane traces the route, waves roll in under the palms, and the venue arrives as a boarding pass your guests can actually read.",
    categories: ["Destination", "Modern"], isNew: true, motion: "Plane route, rolling waves, a tearing boarding pass",
    palettes: [p("goa", "Goa Afternoon", "bfe3e0 fbe3bd fffaf0 163f4a 5f7f84 e2683f 2f9aa0 f3b64c"), p("sunset", "Udaipur Sunset", "f6b58c f8dcae fff6e8 472341 8c6170 c23f5a 7b5a9c f5a03c"), p("andaman", "Andaman Blue", "a5d6ea e7f0dc fbfdf8 0e3357 5b7b95 0f6fae 29a3b8 f2a65a")],
    fonts: { id: "template", name: "Template default", display: "josefin", body: "jost", script: "allura" },
    scenes: scenes("opening:4.5 couple:5 portrait:4 family:5 events:2.5 venue:5.5 closing:4.5"), eventsPerScene: 3, defaultMusic: "santoor-garden", supports: FULL,
  },
  {
    id: "vintage-romance", name: "Vintage Romance", tagline: "A sealed letter, opened slowly",
    description: "A wax seal cracks, the flap lifts and a letter slides out. Postage stamps, postmarks and iron-gall ink, the way an earlier generation courted.",
    categories: ["Traditional", "Cinematic"], motion: "Envelope opening, wax seal, stamped postmarks",
    palettes: [p("sepia", "Sepia Letter", "cdb591 a98a62 f6ebd3 3f2a1c 7d6349 8a2b22 b58a4a 5d7168"), p("airmail", "Air Mail", "b9c4c6 8d9fa6 f8f2e2 22313f 65717a 27507a b3392f 8a7b52"), p("rosewood", "Rosewood", "8a5a50 603a35 f8ebdc 42211f 84605a 6d1f2c bf8a55 7c8a74")],
    fonts: { id: "template", name: "Template default", display: "fell", body: "fell", script: "pinyon" },
    scenes: scenes("opening:6.5 family:5.5 couple:5 portrait:4 events:2.5 venue:5 closing:4.5"), eventsPerScene: 3, defaultMusic: "piano-vows", supports: { ...FULL, particles: false },
  },
  {
    id: "divine-blessings", name: "Divine Blessings", tagline: "Temple bells, lotus light and a mantra",
    description: "A stone shikhara at sunrise with bells swinging in the foreground. A lotus opens under the names and a row of diyas stays lit from beginning to end.",
    categories: ["Spiritual", "Traditional"], motion: "Swinging bells, opening lotus, turning sun-mandala",
    palettes: [p("saffron", "Saffron Dawn", "fbe3b4 f39b45 fff4da 5b1f0f 97582f b8431a e9871e a63a50"), p("sandal", "Sandalwood", "f3e6cf d9b98a fdf7ea 4a2c18 876748 9a5a24 cf9540 8d3b34"), p("temple-night", "Evening Aarti", "2a1020 64213a 3b172b ffefd2 e0b79a f2b04a ff8636 c74f68")],
    fonts: { id: "template", name: "Template default", display: "tiro", body: "tiro" },
    scenes: scenes("opening:5 family:5.5 couple:5 events:2.5 portrait:4 venue:5 closing:5"), eventsPerScene: 3, defaultMusic: "morning-raga", supports: FULL,
  },
  {
    id: "celestial-wedding", name: "Celestial Wedding", tagline: "Sun and moon, meeting on your date",
    description: "An engraved astrolabe turns behind your names while a sun and moon travel their orbits and meet on the wedding day. Constellations join the dots between events.",
    categories: ["Modern", "Cinematic", "Spiritual"], featured: true, motion: "Orbiting sun and moon, drawing constellations",
    palettes: [p("indigo", "Ink & Brass", "10122b 252a57 1a1d40 f6ecd4 a8a9c9 d8b46a f3dfae 6a6fb5"), p("parchment", "Star Chart", "f1e6cc dfcba0 faf3e1 2a2540 736a78 8f6a2a b98f43 545a96"), p("aubergine", "Aubergine", "21102b 45234f 2f183b f8ead9 c3a6c4 e4b377 f5dcb4 8b5a98")],
    fonts: { id: "template", name: "Template default", display: "poiret", body: "josefin" },
    scenes: scenes("opening:5 couple:5 portrait:4 family:5 events:2.5 venue:5 closing:5"), eventsPerScene: 4, defaultMusic: "starlit-ambient", supports: FULL,
  },
];

export const templateIds = templates.map((t) => t.id);
export const getTemplate = (id: string): Template | undefined => templates.find((t) => t.id === id);
export const relatedTemplates = (t: Template, n = 4): Template[] =>
  templates.filter((o) => o.id !== t.id)
    .map((o) => ({ o, score: o.categories.filter((c) => t.categories.includes(c)).length }))
    .sort((a, b) => b.score - a.score).slice(0, n).map((x) => x.o);

export type Mood = "Light and airy" | "Dark and dramatic" | "Bright and festive";
export const moods: Mood[] = ["Light and airy", "Dark and dramatic", "Bright and festive"];
const festive = new Set(["traditional-sanskar", "rajasthani-royalty", "modern-geometry", "destination-dreams", "mughal-garden", "divine-blessings"]);
/** Style filter. Dark or light is read from the signature palette. */
export function moodOf(t: Template): Mood {
  if (festive.has(t.id)) return "Bright and festive";
  const n = parseInt(t.palettes[0].bg.slice(1), 16);
  return 0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255) < 110 ? "Dark and dramatic" : "Light and airy";
}
