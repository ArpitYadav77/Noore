import { fontStack, getFont, loadFonts } from "@/video/engine/fonts";
import { getDesign, H, W, type Design } from "./designs";
import type { Biodata } from "./model";

type Ctx = CanvasRenderingContext2D;
interface Block { h: number; keep?: boolean; draw: (y: number) => void }
const wrap = (c: Ctx, text: string, max: number): string[] => text.split("\n").flatMap((para) => {
  const out: string[] = []; let line = "";
  const push = (word: string) => { // Break a single word that is wider than the line.
    let w = word; while (c.measureText(w).width > max && w.length > 1) { let n = w.length - 1; while (n > 1 && c.measureText(w.slice(0, n)).width > max) n--; out.push(w.slice(0, n)); w = w.slice(n); } line = w; };
  for (const word of para.split(/\s+/).filter(Boolean)) { const next = line ? `${line} ${word}` : word; if (c.measureText(next).width <= max) line = next; else { if (line) out.push(line); line = ""; push(word); } }
  if (line) out.push(line); return out;
});
const NARROW = 0.66;

/** Lays the page out at one text scale. Returns pages of blocks, so a long biodata continues on a second sheet. */
function layout(c: Ctx, b: Biodata, d: Design, photo: CanvasImageSource | null, k: number) {
  const display = getFont(d.display), body = getFont(d.body); const dfont = (s: number) => `${display.weight} ${s * k * display.scale}px ${fontStack(display)}`; const bfont = (s: number, bold = false) => `${bold ? body.bold : body.weight} ${s * k * body.scale}px ${fontStack(body)}`;
  const x0 = d.inset.x, x1 = W - d.inset.x, full = x1 - x0; const bottom = H - d.inset.bottom; const cx = W / 2;
  const text = (t: string, x: number, y: number, font: string, fill: string, align: CanvasTextAlign = "left") => { c.font = font; c.fillStyle = fill; c.textAlign = align; c.textBaseline = "alphabetic"; c.fillText(t, x, y); };
  const head: Block[] = [];
  if (b.invocation.trim()) { c.font = dfont(30); head.push(...wrap(c, b.invocation, full).map((l) => ({ h: 52 * k, draw: (y: number) => text(l, cx, y + 34 * k, dfont(30), d.soft, "center") }))); }
  if (b.heading.trim()) head.push({ h: 58 * k, draw: (y) => { text(b.heading, cx, y + 38 * k, dfont(34), d.soft, "center"); const w = c.measureText(b.heading).width / 2 + 28; c.strokeStyle = d.line; c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * w, y + 27 * k); c.lineTo(cx + s * (w + 130), y + 27 * k); c.stroke(); } } });
  if (b.name.trim()) { c.font = dfont(74); const lines = wrap(c, b.name, full); lines.forEach((l, i) => head.push({ h: (i === lines.length - 1 ? 116 : 84) * k, draw: (y) => text(l, cx, y + 70 * k, dfont(74), d.accent, "center") })); }
  const pw = 290, ph = 372, photoTop = d.inset.top + head.reduce((n, h) => n + h.h, 0) + 14 * k;
  const pages: { y: number; b: Block }[][] = [[]]; let y = d.inset.top; const put = (q: Block) => { pages.at(-1)!.push({ y, b: q }); y += q.h; };
  head.forEach(put);
  const beside = (at: number) => photo && pages.length === 1 && at < photoTop + ph + 24;
  const fresh = () => { pages.push([]); y = d.inset.top + 70; };
  const labelW = Math.min(300, 262 * Math.max(k, 0.85));
  for (const s of b.sections) {
    const rows = s.rows.filter((r) => r.value.trim()); if (!rows.length) continue;
    y += 12 * k;
    if (y + 150 * k > bottom) fresh();
    if (s.title.trim()) put({ h: 64 * k, draw: (at) => { text(s.title, x0, at + 40 * k, dfont(35), d.accent); const w = c.measureText(s.title).width; const end = photo && at < photoTop + ph + 24 && at > d.inset.top + 40 && pages[0].some((e) => e.y === at && e.b.h === 64 * k) ? x1 - pw - 40 : x1; c.strokeStyle = d.line; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + w + 22, at + 29 * k); c.lineTo(end, at + 29 * k); c.stroke(); } });
    for (const r of rows) {
      const width = (beside(y) ? full - pw - 44 : full) - labelW; c.font = bfont(27, true); const labels = wrap(c, r.label, labelW - 26); c.font = bfont(27); const values = wrap(c, r.value, width); const n = Math.max(labels.length, values.length, 1); const h = (n * 38 + 9) * k;
      if (y + h > bottom) fresh();
      put({ h, draw: (at) => { labels.forEach((l, i) => text(l, x0, at + (29 + i * 38) * k, bfont(27, true), d.soft)); values.forEach((l, i) => text(l, x0 + labelW, at + (29 + i * 38) * k, bfont(27), d.ink)); } });
    }
  }
  const end = pages.length === 1 ? Math.max(y, photo ? photoTop + ph : 0) : y;
  return { pages, photoBox: { x: x1 - pw, y: photoTop, w: pw, h: ph }, spare: bottom - end };
}
function drawPhoto(c: Ctx, d: Design, img: CanvasImageSource & { width: number; height: number }, box: { x: number; y: number; w: number; h: number }, focus: number) {
  const shape = (g: number) => { const { x, y, w, h } = { x: box.x - g, y: box.y - g, w: box.w + g * 2, h: box.h + g * 2 }; c.beginPath(); if (d.photo === "oval") c.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); else if (d.photo === "arch") { c.moveTo(x, y + h); c.lineTo(x, y + h * 0.36); c.bezierCurveTo(x, y + h * 0.14, x + w * 0.36, y + h * 0.13, x + w / 2, y); c.bezierCurveTo(x + w * 0.64, y + h * 0.13, x + w, y + h * 0.14, x + w, y + h * 0.36); c.lineTo(x + w, y + h); c.closePath(); } else c.roundRect(x, y, w, h, 10); };
  c.save(); shape(0); c.clip(); const s = Math.max(box.w / img.width, box.h / img.height); const iw = img.width * s, ih = img.height * s; c.imageSmoothingQuality = "high"; c.drawImage(img, box.x + (box.w - iw) / 2, box.y + (box.h - ih) * (focus / 100), iw, ih); c.restore();
  c.strokeStyle = d.line; c.lineWidth = 5; shape(2); c.stroke(); c.lineWidth = 1.5; shape(12); c.stroke();
}
let cached: { src: string; img: HTMLImageElement } | null = null;
async function photoOf(src?: string) { if (!src) return null; if (cached?.src === src) return cached.img; const img = new Image(); img.src = src; await img.decode(); cached = { src, img }; return img; }

/** Draws every page. The preview, the PNG and the PDF all come from here, so they always match. */
export async function drawBiodata(b: Biodata, scale = 1): Promise<HTMLCanvasElement[]> {
  const d = getDesign(b.designId); await loadFonts([d.display, d.body]); const photo = await photoOf(b.photo).catch(() => null);
  const probe = document.createElement("canvas").getContext("2d")!; let k = 1.16; let plan = layout(probe, b, d, photo, k);
  while ((plan.pages.length > 1 || plan.spare < 0) && k > NARROW) { k -= 0.03; plan = layout(probe, b, d, photo, k); }
  if (plan.pages.length > 1) { k = 0.9; plan = layout(probe, b, d, photo, k); }
  const count = plan.pages.length; const down = count === 1 ? Math.min(40, Math.max(0, plan.spare) * 0.15) : 0;
  return Array.from({ length: count }, (_, i) => {
    const canvas = document.createElement("canvas"); canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale); const c = canvas.getContext("2d")!; c.scale(scale, scale); d.art(c); c.translate(0, down);
    const p = layout(c, b, d, photo, k); p.pages[i].forEach((e) => e.b.draw(e.y)); if (i === 0 && photo) drawPhoto(c, d, photo, p.photoBox, b.photoFocus);
    return canvas;
  });
}
const blob = (c: HTMLCanvasElement, type: string, q?: number) => new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("The file could not be made. Please try again."))), type, q));
export async function toImages(b: Biodata): Promise<Blob[]> { return Promise.all((await drawBiodata(b, 2)).map((c) => blob(c, "image/jpeg", 0.93))); }
/** A small A4 PDF writer: one JPEG per page, so every script and ornament prints exactly as shown. */
export async function toPdf(b: Biodata): Promise<Blob> {
  const pages = await drawBiodata(b, 2); const jpgs = await Promise.all(pages.map(async (c) => new Uint8Array(await (await blob(c, "image/jpeg", 0.92)).arrayBuffer())));
  const enc = new TextEncoder(); const parts: Uint8Array[] = []; const at: number[] = []; let size = 0; const add = (x: string | Uint8Array) => { const u = typeof x === "string" ? enc.encode(x) : x; parts.push(u); size += u.length; }; const obj = (n: number, ...body: (string | Uint8Array)[]) => { at[n] = size; add(`${n} 0 obj\n`); body.forEach(add); add("\nendobj\n"); };
  add("%PDF-1.4\n%âãÏÓ\n"); obj(1, "<</Type/Catalog/Pages 2 0 R>>"); obj(2, `<</Type/Pages/Count ${jpgs.length}/Kids[${jpgs.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}]>>`);
  jpgs.forEach((j, i) => { const n = 3 + i * 3; const draw = "q 595.28 0 0 841.89 0 0 cm /I Do Q"; obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`); obj(n + 1, `<</Length ${draw.length}>>stream\n${draw}\nendstream`); obj(n + 2, `<</Type/XObject/Subtype/Image/Width ${pages[i].width}/Height ${pages[i].height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`, j, "\nendstream"); });
  const start = size; add(`xref\n0 ${at.length}\n0000000000 65535 f \n${at.slice(1).map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}trailer<</Size ${at.length}/Root 1 0 R>>\nstartxref\n${start}\n%%EOF`);
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}
