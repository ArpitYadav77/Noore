// Cuts the gold lettering and the arch out of brand/noore-logo.webp as transparent images for light and dark pages.
import sharp from "sharp";
const src = "brand/noore-logo.webp", S = 2;
const clamp = (v) => Math.max(0, Math.min(1, v));
async function cut(name, box, skip = () => false) {
  const { data, info } = await sharp(src).extract(box).resize(box.width * S, null, { kernel: "lanczos3" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const n = info.width * info.height, gold = Buffer.alloc(n * 4), wine = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    const x = (i % info.width) / S + box.left, y = Math.floor(i / info.width) / S + box.top;
    const alpha = skip(x, y) ? 0 : Math.round(255 * clamp((data[i * 3 + 1] - 66) / 44));
    data.copy(gold, i * 4, i * 3, i * 3 + 3); wine.set([0x5b, 0x12, 0x26], i * 4); gold[i * 4 + 3] = wine[i * 4 + 3] = alpha;
  }
  const raw = { raw: { width: info.width, height: info.height, channels: 4 } };
  for (const [tone, img] of [["gold", gold], ["wine", wine]]) await sharp(await sharp(img, raw).png().toBuffer()).trim({ threshold: 1 }).webp({ quality: 92, alphaQuality: 100 }).toFile(`public/brand/${name}-${tone}.webp`);
  return sharp(gold, raw).png().toBuffer();
}
const arch = await cut("mark", { left: 505, top: 105, width: 525, height: 272 }, (x, y) => x < 575 && y < 200);
await cut("word", { left: 305, top: 305, width: 925, height: 312 }, (x, y) => y < 379 && x < 1060 && !(y > 364 && x < 480));
await cut("full", { left: 305, top: 105, width: 925, height: 560 }, (x, y) => y < 360 && x < 512 || (x < 575 && y < 200));
const icon = async (size, out) => sharp({ create: { width: size, height: size, channels: 3, background: "#430b1a" } }).composite([{ input: await sharp(arch).trim({ threshold: 1 }).resize(Math.round(size * 0.86)).toBuffer() }]).png().toFile(out);
await icon(192, "src/app/icon.png"); await icon(180, "src/app/apple-icon.png");
await sharp(src).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 86 }).toFile("public/brand/share.jpg");
