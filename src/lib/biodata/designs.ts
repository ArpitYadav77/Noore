export const W = 1240, H = 1754; // A4 at 150 dpi. Exports are drawn at twice this size.
type Ctx = CanvasRenderingContext2D;
export interface Design {
  id: string; name: string; paper: string; ink: string; soft: string; accent: string; line: string;
  display: string; body: string; photo: "arch" | "oval" | "rect"; /** Clear space inside the artwork. */ inset: { x: number; top: number; bottom: number };
  art: (c: Ctx) => void;
}
const TAU = Math.PI * 2;
const path = (c: Ctx, f: () => void) => { c.beginPath(); f(); };
/** Bottom corners are smaller so they stay clear of the last lines of text. */
const corners = (c: Ctx, draw: (low: boolean) => void) => { for (const [x, y, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 0.66, -0.66], [W, H, -0.66, -0.66]]) { c.save(); c.translate(x, y); c.scale(sx, sy); draw(sy < 0); c.restore(); } };
const petal = (c: Ctx, len: number, wide: number) => path(c, () => { c.moveTo(0, 0); c.bezierCurveTo(wide, -len * 0.3, wide * 0.8, -len * 0.78, 0, -len); c.bezierCurveTo(-wide * 0.8, -len * 0.78, -wide, -len * 0.3, 0, 0); });
const ring = (c: Ctx, n: number, r: number, draw: (i: number) => void, from = 0, to = TAU) => { for (let i = 0; i < n; i++) { c.save(); c.rotate(from + ((to - from) * i) / n); c.translate(0, -r); draw(i); c.restore(); } };
const rand = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function gold(c: Ctx, x0: number, y0: number, x1: number, y1: number) { const g = c.createLinearGradient(x0, y0, x1, y1); [["#8f6521", 0], ["#e9c777", 0.25], ["#b98a3a", 0.5], ["#f3dc9c", 0.72], ["#94691f", 1]].forEach(([k, p]) => g.addColorStop(p as number, k as string)); return g; }
function mandala(c: Ctx, r: number) {
  path(c, () => c.arc(0, 0, r * 0.12, 0, TAU)); c.fill();
  ring(c, 12, r * 0.16, () => { petal(c, r * 0.24, r * 0.06); c.stroke(); }); path(c, () => c.arc(0, 0, r * 0.44, 0, TAU)); c.stroke();
  ring(c, 24, r * 0.46, (i) => { petal(c, r * 0.2, r * 0.045); if (i % 2) c.fill(); else c.stroke(); }); path(c, () => c.arc(0, 0, r * 0.7, 0, TAU)); c.stroke();
  ring(c, 24, r * 0.72, () => { petal(c, r * 0.22, r * 0.085); c.stroke(); }, TAU / 48, TAU + TAU / 48); ring(c, 48, r * 0.97, () => { path(c, () => c.arc(0, 0, r * 0.012, 0, TAU)); c.fill(); });
}
function flower(c: Ctx, r: number, tones: string[], layers = 4, seed = 7) { const q = rand(seed); for (let k = 0; k < layers; k++) { const n = 9 - k; const rr = r * (1 - k * 0.22); c.fillStyle = tones[Math.min(k, tones.length - 1)]; ring(c, n, 0, () => { petal(c, rr, rr * 0.42); c.fill(); }, q() * 2, q() * 2 + TAU); } c.fillStyle = tones[tones.length - 1]; path(c, () => c.arc(0, 0, r * 0.13, 0, TAU)); c.fill(); }
function marigold(c: Ctx, r: number, tone: "o" | "y") { const t = tone === "o" ? ["#b8480b", "#d9660f", "#ee8420", "#f8a53a"] : ["#c98506", "#e6a30f", "#f6bd26", "#ffd658"]; for (let k = 0; k < 4; k++) { const n = 13 - k * 2; const rr = r * (1 - k * 0.24); c.fillStyle = t[k]; path(c, () => { for (let i = 0; i <= n * 8; i++) { const a = (i / (n * 8)) * TAU + k * 0.4; const q = rr * (0.88 + 0.12 * Math.abs(Math.sin((a * n) / 2))); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } }); c.fill(); } }
function leaf(c: Ctx, len: number, fill: string, vein: string) { c.fillStyle = fill; petal(c, len, len * 0.27); c.fill(); c.strokeStyle = vein; c.lineWidth = 1.5; path(c, () => { c.moveTo(0, -len * 0.05); c.lineTo(0, -len * 0.9); }); c.stroke(); }
function sprig(c: Ctx, len: number, n: number, fill: string, vein: string, bend = 0.5) { c.strokeStyle = vein; c.lineWidth = 3; c.save(); for (let i = 0; i < n; i++) { const step = len / n; path(c, () => { c.moveTo(0, 0); c.lineTo(0, -step); }); c.stroke(); c.translate(0, -step); c.rotate(bend / n); const size = len * 0.2 * (1.15 - (i / n) * 0.6); for (const s of [-1, 1]) { c.save(); c.rotate(s * 0.95); leaf(c, size, fill, vein); c.restore(); } } leaf(c, len * 0.14, fill, vein); c.restore(); }
/** The scalloped arch from the NOORÉ logo, as a window for the page. */
function archWindow(c: Ctx, x: number, top: number, w: number, bottom: number) { const m = x + w / 2, r = x + w; c.moveTo(x, bottom); c.lineTo(x, top + 215); c.bezierCurveTo(x + 6, top + 150, x + 90, top + 112, x + 195, top + 128); c.bezierCurveTo(x + 205, top + 62, x + 330, top + 52, m, top); c.bezierCurveTo(r - 330, top + 52, r - 205, top + 62, r - 195, top + 128); c.bezierCurveTo(r - 90, top + 112, r - 6, top + 150, r, top + 215); c.lineTo(r, bottom); c.closePath(); }

export const designs: Design[] = [
  { id: "shahi", name: "Shahi", paper: "#fbf4e6", ink: "#3a1720", soft: "#8a5a34", accent: "#6a1429", line: "#c79a4b", display: "marcellus", body: "cormorant", photo: "arch", inset: { x: 160, top: 268, bottom: 140 }, art: (c) => {
    c.fillStyle = "#5b1226"; c.fillRect(0, 0, W, H); c.save(); c.globalAlpha = 0.5; c.strokeStyle = c.fillStyle = "#a8743a"; c.lineWidth = 2; for (const x of [0, W]) { c.save(); c.translate(x, 60); mandala(c, 330); c.restore(); } c.restore();
    c.fillStyle = "#fbf4e6"; path(c, () => archWindow(c, 78, 66, W - 156, H - 78)); c.fill(); c.strokeStyle = gold(c, 0, 0, W, H); c.lineWidth = 9; c.stroke(); c.lineWidth = 2.5; path(c, () => archWindow(c, 98, 92, W - 196, H - 98)); c.stroke(); c.lineWidth = 3; c.strokeRect(30, 30, W - 60, H - 60);
    c.fillStyle = gold(c, W / 2 - 60, 0, W / 2 + 60, 0); c.save(); c.translate(W / 2, 214); for (const [a, l] of [[-1.25, 54], [1.25, 54], [-0.68, 62], [0.68, 62], [0, 72]]) { c.save(); c.rotate(a); petal(c, l, l * 0.24); c.fill(); c.restore(); } c.restore(); } },
  { id: "genda", name: "Genda", paper: "#fff8e8", ink: "#3d2412", soft: "#96601c", accent: "#a63a0c", line: "#e0982a", display: "yeseva", body: "mukta", photo: "rect", inset: { x: 140, top: 250, bottom: 130 }, art: (c) => {
    c.fillStyle = "#fff8e8"; c.fillRect(0, 0, W, H); c.strokeStyle = "#e0982a"; c.lineWidth = 3; c.strokeRect(46, 46, W - 92, H - 92); c.lineWidth = 1.5; c.strokeRect(58, 58, W - 116, H - 116);
    for (let k = 0; k < 4; k++) for (let i = 0; i <= 12; i++) { const t = i / 12; const x = k * (W / 4) + (t * W) / 4; const y = 18 + Math.sin(t * Math.PI) * 88; c.save(); c.translate(x, y); marigold(c, 25, i % 3 ? "o" : "y"); c.restore(); }
    for (let k = 0; k <= 4; k++) { const x = (k * W) / 4; const long = k === 0 || k === 4 ? 560 : 150; for (let y = 30, i = 0; y < long; y += 40, i++) { c.save(); c.translate(Math.min(W - 24, Math.max(24, x)), y); marigold(c, 24, i % 3 ? "y" : "o"); c.restore(); } c.save(); c.translate(Math.min(W - 24, Math.max(24, x)), long - 8); c.rotate(Math.PI); leaf(c, 74, "#3f6b34", "#274a22"); c.restore(); }
    for (let i = 0; i <= 26; i++) { c.save(); c.translate((i * W) / 26, H - 8); marigold(c, 27, i % 2 ? "o" : "y"); c.restore(); } } },
  { id: "kamal", name: "Kamal", paper: "#fdf3f0", ink: "#472630", soft: "#96606a", accent: "#93344f", line: "#d9a0a0", display: "cormorant", body: "cormorant", photo: "oval", inset: { x: 165, top: 170, bottom: 175 }, art: (c) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#fdf6f1"); g.addColorStop(1, "#fae5e1"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = "#d9a0a0"; c.lineWidth = 2; c.strokeRect(64, 64, W - 128, H - 128); c.strokeRect(76, 76, W - 152, H - 152);
    corners(c, () => { for (const [x, y, r, s] of [[190, 40, 62, 3], [44, 196, 56, 9], [96, 92, 118, 5]]) { c.save(); c.translate(x, y); for (const a of [1.5, 2.4, 3.3]) { c.save(); c.rotate(a + s * 0.2); leaf(c, r * 1.45, "#8aa287", "#6b8469"); c.restore(); } flower(c, r, ["#c96f83", "#dd90a0", "#ecb3bb", "#f8d8d8", "#f0c069"], 4, s); c.restore(); } }); } },
  { id: "neel", name: "Neel", paper: "#101c3d", ink: "#f4ead2", soft: "#cdb67f", accent: "#ecca80", line: "#b8934a", display: "cinzel", body: "cormorant", photo: "arch", inset: { x: 150, top: 175, bottom: 145 }, art: (c) => {
    const g = c.createRadialGradient(W / 2, H * 0.3, 50, W / 2, H * 0.4, H * 0.75); g.addColorStop(0, "#21356b"); g.addColorStop(1, "#0b142e"); c.fillStyle = g; c.fillRect(0, 0, W, H); const q = rand(11); c.fillStyle = "#e9d199"; for (let i = 0; i < 190; i++) { c.globalAlpha = 0.12 + q() * 0.4; path(c, () => c.arc(q() * W, q() * H, 0.7 + q() * 1.9, 0, TAU)); c.fill(); } c.globalAlpha = 1;
    c.strokeStyle = c.fillStyle = gold(c, 0, 0, W, H); c.lineWidth = 2; corners(c, () => mandala(c, 270)); c.lineWidth = 5; c.strokeRect(44, 44, W - 88, H - 88); c.lineWidth = 1.5; c.strokeRect(58, 58, W - 116, H - 116); } },
  { id: "patra", name: "Patra", paper: "#f8f7ef", ink: "#2e372c", soft: "#66745f", accent: "#3d5a3c", line: "#a9b79d", display: "philosopher", body: "mukta", photo: "oval", inset: { x: 150, top: 165, bottom: 165 }, art: (c) => {
    c.fillStyle = "#f8f7ef"; c.fillRect(0, 0, W, H); c.strokeStyle = "#a9b79d"; c.lineWidth = 2; c.strokeRect(70, 70, W - 140, H - 140);
    corners(c, (low) => { c.fillStyle = "#f8f7ef"; path(c, () => c.arc(0, 0, 150, 0, TAU)); c.fill(); for (const [a, l, f] of [[1.95, 430, "#8fa585"], [2.75, 470, "#8fa585"], [2.32, 330, "#5f7d5a"]] as const) { if (low && l === 330) continue; c.save(); c.translate(-6, -6); c.rotate(a); sprig(c, l, 7, f, "#567052", a < 2.2 ? -0.5 : a > 2.6 ? 0.5 : 0.1); c.restore(); } }); } },
  { id: "saral", name: "Saral", paper: "#ffffff", ink: "#26262a", soft: "#74747c", accent: "#7a1f35", line: "#d8d3cb", display: "gilda", body: "mukta", photo: "rect", inset: { x: 120, top: 125, bottom: 105 }, art: (c) => {
    c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.fillStyle = "#7a1f35"; c.fillRect(0, 0, W, 16); c.fillRect(0, H - 16, W, 16); } },
];
export const getDesign = (id: string) => designs.find((d) => d.id === id) ?? designs[0];
export { archWindow };
