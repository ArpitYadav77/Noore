const r2 = (n: number) => Math.round(n * 100) / 100;
export const polar = (cx: number, cy: number, r: number, deg: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r2(cx + r * Math.cos(a)), r2(cy + r * Math.sin(a))];
};

/** Mughal multifoil arch: scalloped lobes rising to an ogee tip. Closed down to y+h. */
export function archPath(x: number, y: number, w: number, h: number, spring: number, lobes = 4): string {
  const cx = x + w / 2; const pts: [number, number][] = [];
  for (let i = 0; i <= lobes; i++) {
    const t = (i / lobes) * (Math.PI / 2);
    pts.push([x + (w / 2) * (1 - Math.cos(t)) , y + spring * 0.12 + spring * 0.88 * (1 - Math.sin(t))]);
  }
  pts[lobes] = [cx - w * 0.045, y + spring * 0.1];
  let d = `M${r2(x)} ${r2(y + h)}V${r2(y + spring)}`;
  for (let i = 1; i <= lobes; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; const q = r2(Math.hypot(bx - ax, by - ay) * 0.56); d += `A${q} ${q} 0 0 1 ${r2(bx)} ${r2(by)}`; }
  d += `Q${r2(cx - w * 0.006)} ${r2(y + spring * 0.08)} ${r2(cx)} ${r2(y)}Q${r2(cx + w * 0.006)} ${r2(y + spring * 0.08)} ${r2(cx + w * 0.045)} ${r2(y + spring * 0.1)}`;
  for (let i = lobes - 1; i >= 0; i--) { const [ax, ay] = pts[i + 1], [bx, by] = pts[i]; const q = r2(Math.hypot(bx - ax, by - ay) * 0.56); d += `A${q} ${q} 0 0 1 ${r2(2 * cx - bx)} ${r2(by)}`; }
  return `${d}V${r2(y + h)}Z`;
}
/** Plain rounded arch. */
export const roundArch = (x: number, y: number, w: number, h: number) => `M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z`;
/** Smooth pointed arch. */
export const pointedArch = (x: number, y: number, w: number, h: number, s: number) =>
  `M${x} ${y + h}V${y + s}C${x} ${y + s * 0.45} ${x + w * 0.32} ${y + s * 0.26} ${x + w / 2} ${y}C${x + w * 0.68} ${y + s * 0.26} ${x + w} ${y + s * 0.45} ${x + w} ${y + s}V${y + h}Z`;
/** Onion dome sitting on (cx, y). */
export const domePath = (cx: number, y: number, w: number, h: number) =>
  `M${r2(cx - w * 0.4)} ${y}C${r2(cx - w * 0.7)} ${r2(y - h * 0.42)} ${r2(cx - w * 0.2)} ${r2(y - h * 0.66)} ${cx} ${r2(y - h)}C${r2(cx + w * 0.2)} ${r2(y - h * 0.66)} ${r2(cx + w * 0.7)} ${r2(y - h * 0.42)} ${r2(cx + w * 0.4)} ${y}Z`;
/** Circle with n soft bumps. */
export function scallop(r: number, n: number, depth: number, cx = 0, cy = 0, turn = 0): string {
  let d = ""; const inner = r * (1 - depth);
  for (let i = 0; i < n; i++) {
    const a = polar(cx, cy, inner, turn + (i * 360) / n), b = polar(cx, cy, inner, turn + ((i + 1) * 360) / n);
    const q = r2(((inner * Math.PI) / n) * 1.06);
    d += `${i ? "" : `M${a[0]} ${a[1]}`}A${q} ${q} 0 0 1 ${b[0]} ${b[1]}`;
  }
  return d + "Z";
}
/** Petal pointing up from the origin. fat 0..1, tip 0 round .. 1 pointed. */
export const petal = (w: number, h: number, tip = 0) =>
  `M0 0C${r2(-w * 0.62)} ${r2(-h * 0.22)} ${r2(-w * (0.72 - tip * 0.22))} ${r2(-h * (0.92 - tip * 0.2))} 0 ${r2(-h)}C${r2(w * (0.72 - tip * 0.22))} ${r2(-h * (0.92 - tip * 0.2))} ${r2(w * 0.62)} ${r2(-h * 0.22)} 0 0Z`;
export const leaf = (l: number, w: number) => `M0 0C${r2(l * 0.25)} ${r2(-w)} ${r2(l * 0.72)} ${r2(-w * 0.8)} ${l} 0C${r2(l * 0.72)} ${r2(w * 0.8)} ${r2(l * 0.25)} ${r2(w)} 0 0Z`;
export const starPath = (r: number, n = 4, inner = 0.18) => {
  let d = ""; for (let i = 0; i < n * 2; i++) { const [x, y] = polar(0, 0, i % 2 ? r * inner : r, (i * 180) / n); d += `${i ? "L" : "M"}${x} ${y}`; } return d + "Z";
};
export const wave = (w: number, y: number, amp: number, len: number, phase: number, bottom: number) => {
  let d = `M0 ${r2(y + Math.sin(phase) * amp)}`;
  for (let x = 30; x <= w; x += 30) d += `L${x} ${r2(y + Math.sin(phase + (x / len) * Math.PI * 2) * amp)}`;
  return `${d}V${bottom}H0Z`;
};
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
