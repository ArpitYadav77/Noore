import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import type { FontPairing } from "../../lib/types";
import faces from "./font-faces.json";

export interface FontDef {
  family: string;
  /** Devanagari partner, used automatically for Hindi characters. */
  deva: string;
  fallback: "serif" | "sans-serif" | "cursive";
  weight: number;
  bold: number;
  /** Optical size correction, so swapping fonts keeps headings a similar size. */
  scale: number;
  lineHeight: number;
  joined?: boolean;
}
const f = (family: string, deva: string, fallback: FontDef["fallback"], weight: number, bold: number, scale = 1, lineHeight = 1.15, joined = false): FontDef =>
  ({ family, deva, fallback, weight, bold, scale, lineHeight, joined });

/** The approved font library. All are SIL Open Font License, which permits commercial embedding. */
export const fontLibrary: Record<string, FontDef> = {
  "cinzel-decorative": f("Cinzel Decorative", "Rozha One", "serif", 400, 700, 0.84, 1.2),
  cinzel: f("Cinzel", "Tiro Devanagari Hindi", "serif", 400, 600, 0.86, 1.2),
  cormorant: f("Cormorant Garamond", "Tiro Devanagari Hindi", "serif", 500, 600, 1.12, 1.12),
  rozha: f("Rozha One", "Rozha One", "serif", 400, 400, 1, 1.14),
  mukta: f("Mukta", "Mukta", "sans-serif", 400, 600, 1, 1.35),
  italiana: f("Italiana", "Tiro Devanagari Hindi", "serif", 400, 400, 1.12, 1.1),
  jost: f("Jost", "Mukta", "sans-serif", 400, 500, 0.98, 1.35),
  marcellus: f("Marcellus", "Tiro Devanagari Hindi", "serif", 400, 400, 1, 1.15),
  yeseva: f("Yeseva One", "Yatra One", "serif", 400, 400, 0.94, 1.12),
  josefin: f("Josefin Sans", "Mukta", "sans-serif", 400, 600, 1, 1.25),
  quicksand: f("Quicksand", "Mukta", "sans-serif", 500, 600, 0.95, 1.3),
  bodoni: f("Bodoni Moda", "Rozha One", "serif", 400, 600, 0.95, 1.12),
  syne: f("Syne", "Mukta", "sans-serif", 700, 800, 0.88, 1.05),
  oswald: f("Oswald", "Mukta", "sans-serif", 300, 500, 0.95, 1.18),
  poiret: f("Poiret One", "Mukta", "sans-serif", 400, 400, 1.04, 1.12),
  playfair: f("Playfair Display", "Rozha One", "serif", 400, 600, 0.95, 1.15),
  forum: f("Forum", "Tiro Devanagari Hindi", "serif", 400, 400, 1.08, 1.1),
  philosopher: f("Philosopher", "Yatra One", "serif", 400, 700, 1.04, 1.12),
  fell: f("IM Fell English", "Tiro Devanagari Hindi", "serif", 400, 400, 1.04, 1.18),
  tiro: f("Tiro Devanagari Hindi", "Tiro Devanagari Hindi", "serif", 400, 400, 0.98, 1.25),
  yatra: f("Yatra One", "Yatra One", "serif", 400, 400, 0.95, 1.15),
  gilda: f("Gilda Display", "Tiro Devanagari Hindi", "serif", 400, 400, 1, 1.15),
  "great-vibes": f("Great Vibes", "Tiro Devanagari Hindi", "cursive", 400, 400, 1.2, 1.15, true),
  parisienne: f("Parisienne", "Tiro Devanagari Hindi", "cursive", 400, 400, 1.12, 1.2, true),
  allura: f("Allura", "Tiro Devanagari Hindi", "cursive", 400, 400, 1.28, 1.1, true),
  pinyon: f("Pinyon Script", "Tiro Devanagari Hindi", "cursive", 400, 400, 1.18, 1.15, true),
};
export const getFont = (id: string): FontDef => fontLibrary[id] ?? fontLibrary.cormorant;
export const fontStack = (d: FontDef) => `"${d.family}", "${d.deva}", ${d.fallback}`;

/** Pairings a customer can choose instead of the template's own. */
export const fontPairings: FontPairing[] = [
  { id: "classic", name: "Classic", display: "cormorant", body: "cormorant" },
  { id: "regal", name: "Regal", display: "cinzel", body: "cormorant" },
  { id: "handwritten", name: "Handwritten", display: "cormorant", body: "cormorant", script: "great-vibes" },
  { id: "editorial", name: "Editorial", display: "bodoni", body: "jost" },
  { id: "airy", name: "Airy", display: "italiana", body: "jost" },
  { id: "friendly", name: "Friendly", display: "yeseva", body: "josefin" },
  { id: "indian", name: "Bold Indian", display: "rozha", body: "mukta" },
  { id: "devanagari", name: "Best for Hindi", display: "tiro", body: "tiro" },
];
export const resolvePairing = (template: FontPairing, id: string): FontPairing => fontPairings.find((x) => x.id === id) ?? template;

const registered = new Set<string>();
const SAMPLE = "Aa अ &";
export async function loadFonts(ids: string[]): Promise<void> {
  const defs = ids.map(getFont);
  const families = new Set(defs.flatMap((d) => [d.family, d.deva]));
  for (const face of faces) {
    if (!families.has(face.family) || registered.has(face.file)) continue;
    registered.add(face.file);
    document.fonts.add(new FontFace(face.family, `url("${staticFile(face.file)}") format("woff2")`, { weight: String(face.weight), unicodeRange: face.range }));
  }
  const wanted = faces.filter((x) => families.has(x.family));
  await Promise.all([...new Set(wanted.map((x) => `${x.weight} 40px "${x.family}"`))].map((css) => document.fonts.load(css, SAMPLE)));
}

/** Holds both the preview and the MP4 renderer until real fonts are available, so text is measured correctly. */
export function useFonts(ids: string[]): boolean {
  const key = ids.join("|");
  const [ready, setReady] = useState<string | null>(null);
  useEffect(() => {
    const handle = delayRender(`Loading fonts ${key}`);
    let live = true;
    loadFonts(key.split("|")).then(() => { if (live) setReady(key); continueRender(handle); }, (e) => cancelRender(e));
    return () => { live = false; continueRender(handle); };
  }, [key]);
  return ready === key;
}
