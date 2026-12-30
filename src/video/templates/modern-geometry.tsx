import { memo } from "react";
import { interpolate, random } from "remotion";
import type { Palette } from "../../lib/types";
import { easeInOut, mix, Ornament, ramp, useInvitation, useWorld, type TemplateArt } from "../engine/context";
import { petal, range } from "../primitives/geometry";
import { BlockDivider } from "../primitives/ornament";
import { Fill, Layer } from "../primitives/svg";

const S = 270;
const Tile = memo(function Tile({ pal, kind, v }: { pal: Palette; kind: number; v: number }) {
  const sets = [[pal.accent, pal.accent2, pal.ink], [pal.accent2, pal.accent3, pal.bg], [pal.accent3, pal.bg, pal.accent2], [pal.ink, pal.accent, pal.bg2], [pal.bg2, pal.accent, pal.accent3]]; const [a, b, c] = sets[v % sets.length];
  return <g><rect width={S + 1} height={S + 1} fill={a} />
    {kind === 0 && <><path d={`M0 0H${S}A${S} ${S} 0 0 1 0 ${S}Z`} fill={b} /><path d={`M0 0H${S * 0.62}A${S * 0.62} ${S * 0.62} 0 0 1 0 ${S * 0.62}Z`} fill={c} /><path d={`M0 0H${S * 0.28}A${S * 0.28} ${S * 0.28} 0 0 1 0 ${S * 0.28}Z`} fill={a} /></>}
    {kind === 1 && range(5).map((i) => <rect key={i} x={0} y={(i * S) / 5} width={((5 - i) * S) / 5} height={S / 5 + 1} fill={i % 2 ? c : b} />)}
    {kind === 2 && <g transform={`translate(${S / 2} ${S})`}>{range(9).map((i) => <path key={i} transform={`rotate(${-80 + i * 20})`} d={`M0 0L-20 ${-S * 0.94}H20Z`} fill={i % 2 ? c : b} />)}<circle r={S * 0.27} fill={a} /><circle r={S * 0.17} fill={b} /></g>}
    {kind === 3 && <g transform={`translate(${S / 2} ${S / 2})`}>{range(8).map((i) => <path key={i} transform={`rotate(${i * 45})`} d={petal(74, S * 0.46, 1)} fill={i % 2 ? c : b} />)}<circle r={S * 0.1} fill={a} /></g>}
    {kind === 4 && <><path d={`M0 0L${S} ${S}H0Z`} fill={b} /><circle cx={S * 0.68} cy={S * 0.32} r={S * 0.18} fill={c} /></>}
    {kind === 5 && <><path d={`M${S * 0.12} ${S}V${S * 0.5}A${S * 0.38} ${S * 0.38} 0 0 1 ${S * 0.88} ${S * 0.5}V${S}Z`} fill={b} /><path d={`M${S * 0.3} ${S}V${S * 0.54}A${S * 0.2} ${S * 0.2} 0 0 1 ${S * 0.7} ${S * 0.54}V${S}Z`} fill={c} /></>}
  </g>;
});
const H = 1920;
/** [top rows, bottom rows] of tiles for each scene, so the text block keeps moving. */
const PLAN: Record<string, [number, number]> = { opening: [3, 1], couple: [0, 3], portrait: [1, 1], family: [2, 0], events: [0, 2], venue: [2, 0], closing: [1, 3] };
function Stage() {
  const { pal, timeline } = useInvitation(); const { frame, index } = useWorld();
  const at = (k: 0 | 1) => { const i = Math.floor(index); const a = PLAN[timeline.scenes[i].kind][k], b = PLAN[timeline.scenes[Math.min(i + 1, timeline.scenes.length - 1)].kind][k]; return [a, b, index - i] as const; };
  const cell = (r: number, c: number, k: 0 | 1) => {
    const [a, b, f] = at(k); const delay = random(`t${r}${c}${k}`) * 0.5; const e = easeInOut(interpolate(f, [delay, delay + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    const vis = mix(r < a ? 1 : 0, r < b ? 1 : 0, e) * ramp(frame, (r + c) * 4, (r + c) * 4 + 26, easeInOut); if (vis < 0.01) return null;
    const turn = 90 * (Math.floor(random(`r${r}${c}${k}`) * 4) + Math.floor(index) + e); const kind = Math.floor(random(`k${r}${c}${k}`) * 6);
    const y = k ? H - (r + 1) * S : r * S; const shift = (1 - vis) * S * (c % 2 ? 1 : -1);
    return <g key={`${k}${r}${c}`} clipPath={`url(#mgx)`} transform={`translate(${c * S} ${y})`}><g transform={`translate(0 ${shift}) translate(${S / 2} ${S / 2}) rotate(${turn}) translate(${-S / 2} ${-S / 2})`}><Tile pal={pal} kind={kind} v={Math.floor(random(`v${r}${c}${k}`) * 5)} /></g></g>;
  };
  return <><Fill style={{ background: pal.bg }} /><Layer><defs><clipPath id="mgx"><rect width={S + 0.5} height={S + 0.5} /></clipPath></defs><Ornament>{([0, 1] as const).flatMap((k) => range(3).flatMap((r) => range(4).map((c) => cell(r, c, k))))}</Ornament></Layer></>;
}
export const art: TemplateArt = {
  theme: { reveal: "rise", exit: "left", head: "ink", tracking: -0.02, couple: "tall", family: "stacked", events: "table", venue: "numeral", portrait: "square", Divider: BlockDivider },
  Stage, box: (k) => { const [a, b] = PLAN[k]; const y = a * S + (a ? 70 : 110); return { x: 110, y, w: 860, h: H - y - (b * S + (b ? 70 : 110)) }; },
};
