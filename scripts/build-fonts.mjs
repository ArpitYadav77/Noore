// Copies the licensed (OFL / Apache) font files we use out of @fontsource into public/fonts and
// writes the manifest used by BOTH the website preview and the video renderer. Run after adding a font.
import { copyFile, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FONTS = {
  "gilda-display": [400], mukta: [400, 500, 600], cinzel: [400, 600], "cinzel-decorative": [400, 700],
  "cormorant-garamond": [400, 500, 600], "great-vibes": [400], "rozha-one": [400], italiana: [400], jost: [300, 400, 500],
  marcellus: [400], "yeseva-one": [400], "josefin-sans": [300, 400, 600], parisienne: [400], quicksand: [400, 500, 600],
  "bodoni-moda": [400, 600], syne: [500, 700, 800], "pinyon-script": [400], "im-fell-english": [400],
  "tiro-devanagari-hindi": [400], "yatra-one": [400], "playfair-display": [400, 600], "poiret-one": [400],
  oswald: [300, 400, 500], allura: [400], forum: [400], philosopher: [400, 700],
};
const SUBSETS = ["latin", "latin-ext", "devanagari", "extra"];
const out = path.join(root, "public/fonts");
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
const faces = [];
const licences = [];
for (const [id, weights] of Object.entries(FONTS)) {
  const dir = path.join(root, "node_modules/@fontsource", id);
  const pkg = JSON.parse(await readFile(path.join(dir, "package.json"), "utf8"));
  let family = id;
  for (const weight of weights) {
    const css = await readFile(path.join(dir, `${weight}.css`), "utf8");
    for (const block of css.split("@font-face").slice(1)) {
      const name = block.match(/files\/([\w-]+\.woff2)/)?.[1];
      const subset = SUBSETS.find((s) => name === `${id}-${s}-${weight}-normal.woff2`);
      if (!name || !subset) continue;
      family = block.match(/font-family:\s*'([^']+)'/)[1];
      await copyFile(path.join(dir, "files", name), path.join(out, name));
      faces.push({ family, weight, file: `fonts/${name}`, range: block.match(/unicode-range:\s*([^;]+);/)?.[1] ?? "U+0-10FFFF" });
    }
  }
  licences.push(`${family}: ${pkg.license}`);
}
await writeFile(path.join(root, "src/video/engine/font-faces.json"), JSON.stringify(faces, null, 1));
await writeFile(path.join(out, "LICENCES.txt"), "Fonts bundled with this project (via Fontsource)\n\n" + licences.join("\n") + "\n");
console.log(`${faces.length} font files`); console.log(licences.join("\n"));
