import { memo } from "react";
import { random } from "remotion";
import { blend } from "../engine/context";
import { leaf, petal, range, scallop } from "./geometry";

/** Full garden rose, built from overlapping petals that darken towards the heart. */
export const Rose = memo(function Rose({ r = 100, light, dark, seed = "r", open = 1 }: { r?: number; light: string; dark: string; seed?: string; open?: number }) {
  const rings = [[7, 1, 0.98], [6, 0.8, 0.9], [6, 0.6, 0.84], [5, 0.42, 0.8], [4, 0.26, 0.85]];
  return (
    <g>
      {rings.map(([n, size, width], k) => {
        const grow = Math.max(0, Math.min(1, open * 1.6 - (rings.length - k) * 0.12));
        const tone = blend(light, dark, k / (rings.length - 0.6));
        return range(n).map((i) => {
          const a = (i * 360) / n + k * 27 + (random(`${seed}${k}${i}`) - 0.5) * 16;
          const h = r * size * grow * (0.94 + random(`${seed}h${k}${i}`) * 0.12);
          return (
            <g key={`${k}-${i}`} transform={`rotate(${a})`}>
              <path d={petal(h * width * 1.12, h, 0)} fill={blend(tone, dark, 0.16)} />
              <path d={petal(h * width * 1.02, h * 0.95, 0)} fill={tone} />
              <path d={petal(h * width * 0.5, h * 0.62, 0.3)} fill={blend(tone, dark, 0.22)} opacity={0.55} />
            </g>
          );
        });
      })}
      <circle r={r * 0.07 * open} fill={blend(dark, "#000000", 0.12)} />
    </g>
  );
});

export const Marigold = memo(function Marigold({ r = 40, color, deep }: { r?: number; color: string; deep: string }) {
  return (
    <g>
      <path d={scallop(r, 13, 0.1)} fill={blend(color, deep, 0.55)} />
      <path d={scallop(r * 0.84, 12, 0.12, 0, 0, 14)} fill={blend(color, deep, 0.2)} />
      <path d={scallop(r * 0.64, 10, 0.13, 0, 0, 5)} fill={color} />
      <path d={scallop(r * 0.43, 8, 0.14, 0, 0, 20)} fill={blend(color, "#ffffff", 0.22)} />
      <path d={scallop(r * 0.2, 6, 0.16)} fill={blend(color, deep, 0.4)} />
    </g>
  );
});

export const Lotus = memo(function Lotus({ r = 200, light, dark, line, open = 1 }: { r?: number; light: string; dark: string; line: string; open?: number }) {
  const rows: [number, number, number][] = [[9, 82, 1], [7, 60, 0.98], [5, 38, 0.92], [3, 17, 0.84]];
  return (
    <g>
      {rows.map(([n, spread, size], k) => range(n).map((i) => {
        const a = (i / (n - 1) - 0.5) * 2 * spread * open;
        return (
          <g key={`${k}-${i}`} transform={`rotate(${a})`}>
            <path d={petal(r * 0.36, r * size, 1)} fill={blend(dark, light, k / 3)} stroke={line} strokeWidth={r * 0.008} />
            <path d={`M0 ${-r * size * 0.2}L0 ${-r * size * 0.78}`} stroke={line} strokeWidth={r * 0.005} opacity={0.4} />
          </g>
        );
      }))}
    </g>
  );
});

/** Flat inlaid blossom in the pietra dura manner. */
export const InlayFlower = memo(function InlayFlower({ r = 60, a, b, c, n = 6 }: { r?: number; a: string; b: string; c: string; n?: number }) {
  return (
    <g>
      {range(n).map((i) => <g key={i} transform={`rotate(${(i * 360) / n})`}><path d={petal(r * 0.72, r, 0.7)} fill={a} /><path d={petal(r * 0.3, r * 0.66, 1)} fill={b} /></g>)}
      <circle r={r * 0.2} fill={c} />
    </g>
  );
});

export const Leaf = memo(function Leaf({ l = 90, w = 26, fill, vein }: { l?: number; w?: number; fill: string; vein?: string }) {
  return <g><path d={leaf(l, w)} fill={fill} />{vein && <path d={`M${l * 0.06} 0L${l * 0.88} 0`} stroke={vein} strokeWidth={l * 0.018} opacity={0.6} />}</g>;
});

/** Curved stem with alternating leaves. grow 0..1 extends it from the root. */
export const Branch = memo(function Branch({ length = 400, bend = 80, leaves = 9, size = 70, stem, fill, fill2, grow = 1, seed = "b", width = 0.3, buds }: { length?: number; bend?: number; leaves?: number; size?: number; stem: string; fill: string; fill2: string; grow?: number; seed?: string; width?: number; buds?: string }) {
  const at = (t: number): [number, number] => [length * t, -bend * Math.sin(t * Math.PI * 0.9)];
  const d = range(13).map((i) => { const [x, y] = at((i / 12) * grow); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join("");
  return (
    <g>
      <path d={d} fill="none" stroke={stem} strokeWidth={size * 0.05} strokeLinecap="round" />
      {range(leaves).map((i) => {
        const t = (i + 1) / (leaves + 0.2); const p = Math.max(0, Math.min(1, (grow - t) * 5 + (grow >= 1 ? 1 : 0))); if (!p) return null;
        const [x, y] = at(t); const side = i % 2 ? 1 : -1; const l = size * (1.05 - t * 0.45) * (0.85 + random(`${seed}${i}`) * 0.3) * p;
        const tilt = Math.atan2(at(t + 0.02)[1] - y, length * 0.02) * 57.3;
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(tilt + side * (42 + random(`${seed}a${i}`) * 18)).toFixed(1)})`}>
            <Leaf l={l} w={l * width} fill={i % 3 ? fill : fill2} vein={stem} />
            {buds && i % 3 === 1 && <circle cx={l * 1.1} cy={0} r={size * 0.12 * p} fill={buds} />}
          </g>
        );
      })}
    </g>
  );
});

/** Marigold string hung between two points. */
export const Garland = memo(function Garland({ x1, y1, x2, y2, sag, color, deep, color2, r = 26, count }: { x1: number; y1: number; x2: number; y2: number; sag: number; color: string; deep: string; color2?: string; r?: number; count?: number }) {
  const n = count ?? Math.max(4, Math.round((Math.hypot(x2 - x1, y2 - y1) + sag * 1.1) / (r * 1.55)));
  return <g>{range(n + 1).map((i) => { const t = i / n; return <g key={i} transform={`translate(${(x1 + (x2 - x1) * t).toFixed(1)} ${(y1 + (y2 - y1) * t + sag * 4 * t * (1 - t)).toFixed(1)}) rotate(${i * 47})`}><Marigold r={r} color={color2 && i % 4 === 2 ? color2 : color} deep={deep} /></g>; })}</g>;
});

export function Pampas({ h = 700, color, tip, sway = 0, seed = "p" }: { h?: number; color: string; tip: string; sway?: number; seed?: string }) {
  const plume = h * 0.46;
  return (
    <g>
      <path d={`M0 0Q${sway * 0.2} ${-h * 0.5} ${sway} ${-h + plume * 0.9}`} fill="none" stroke={color} strokeWidth={5} />
      <g transform={`translate(${sway} ${-h + plume}) rotate(${sway * 0.16})`}>
        {range(26).map((i) => { const t = i / 25; const s = i % 2 ? 1 : -1; const len = 50 + Math.sin(t * Math.PI) * 74 * (0.8 + random(seed + i) * 0.4); return <path key={i} d={`M0 ${-t * plume}q${s * len * 0.22} ${-len * 0.7} ${s * len * 0.42} ${-len * 1.05}`} stroke={i % 3 ? tip : color} strokeWidth={11 - t * 6} strokeLinecap="round" fill="none" opacity={0.92} />; })}
      </g>
    </g>
  );
}

export const LavenderStem = memo(function LavenderStem({ h = 420, stem, a, b, seed = "l" }: { h?: number; stem: string; a: string; b: string; seed?: string }) {
  return (
    <g>
      <path d={`M0 0Q${h * 0.03} ${-h * 0.5} 0 ${-h}`} stroke={stem} strokeWidth={h * 0.012} fill="none" />
      {range(11).map((i) => { const t = i / 10; const y = -h * 0.56 - t * h * 0.44; const s = h * (0.026 - t * 0.013); return <g key={i} transform={`translate(0 ${y})`}>{[-1, 0, 1].map((k) => <ellipse key={k} cx={k * s * 1.05} cy={Math.abs(k) * s * 0.4} rx={s * 0.72} ry={s * 1.1} transform={`rotate(${k * 28})`} fill={k === -1 ? b : k === 0 && i % 2 ? blend(a, b, 0.35) : a} opacity={0.9 + random(`${seed}${i}${k}`) * 0.1} />)}</g>; })}
    </g>
  );
});

export const Cypress = memo(function Cypress({ h = 400, fill, shade }: { h?: number; fill: string; shade: string }) {
  const w = h * 0.13;
  return <g><rect x={-w * 0.12} y={-h * 0.08} width={w * 0.24} height={h * 0.08} fill={shade} /><path d={`M0 ${-h}C${w * 0.5} ${-h * 0.75} ${w * 1.1} ${-h * 0.35} ${w * 0.7} ${-h * 0.08}Q0 ${-h * 0.02} ${-w * 0.7} ${-h * 0.08}C${-w * 1.1} ${-h * 0.35} ${-w * 0.5} ${-h * 0.75} 0 ${-h}Z`} fill={fill} /><path d={`M0 ${-h}C${w * 0.5} ${-h * 0.75} ${w * 1.1} ${-h * 0.35} ${w * 0.7} ${-h * 0.08}Q${w * 0.3} ${-h * 0.04} 0 ${-h * 0.05}Z`} fill={shade} opacity={0.45} /></g>;
});

export const Palm = memo(function Palm({ h = 700, trunk, leafA, leafB, sway = 0 }: { h?: number; trunk: string; leafA: string; leafB: string; sway?: number }) {
  const [tx, ty] = [h * 0.16, -h];
  return (
    <g>
      <path d={`M-14 0C${h * 0.02} ${-h * 0.4} ${h * 0.05} ${-h * 0.75} ${tx - 6} ${ty}L${tx + 8} ${ty}C${h * 0.1} ${-h * 0.7} ${h * 0.07} ${-h * 0.4} 22 0Z`} fill={trunk} />
      {[-168, -140, -105, -72, -40, -12, 14, 196].map((a, i) => (
        <g key={i} transform={`translate(${tx} ${ty}) rotate(${a + sway * (1 + (i % 3) * 0.4)})`}>
          <path d={`M0 0Q${h * 0.2} ${-h * 0.11} ${h * 0.4} ${h * 0.05}`} stroke={i % 2 ? leafA : leafB} strokeWidth={6} fill="none" />
          {range(12).map((k) => { const t = (k + 1) / 13; const x = h * 0.4 * t; const y = -h * 0.22 * t * (1 - t) * 0.95 + h * 0.05 * t * t; const l = h * 0.1 * Math.sin(Math.PI * (0.18 + t * 0.78)); return <path key={k} d={`M${x} ${y}q${l * 0.5} ${l * 0.35} ${l * 0.62} ${l}q${-l * 0.6} ${-l * 0.3} ${-l * 0.95} ${-l * 0.9}Z`} fill={i % 2 ? leafA : leafB} />; })}
        </g>
      ))}
    </g>
  );
});
