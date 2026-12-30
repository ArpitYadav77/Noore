import { memo } from "react";
import { random } from "remotion";
import type { Palette } from "../../lib/types";
import { blend, isDark, mix, Ornament, ramp, usePalette, useWorld, type TemplateArt } from "../engine/context";
import { Branch, Leaf, Rose } from "../primitives/flora";
import { range } from "../primitives/geometry";
import { FlourishDivider } from "../primitives/ornament";
import { Particles } from "../primitives/particles";
import { At, Fill, Layer } from "../primitives/svg";

/** Point and direction along the arbour, 0 at the foot, 1 at the crown. */
const arch = (t: number, inset = 0): [number, number, number] => {
  const straight = 1080, r = 486 - inset, arc = (r * Math.PI) / 2, d = t * (straight + arc);
  if (d < straight) return [54 + inset, 1720 - d, -90];
  const a = (d - straight) / r; return [540 - r * Math.cos(a), 640 - r * Math.sin(a), -90 + (a * 180) / Math.PI];
};
const Ivy = memo(function Ivy({ pal, p }: { pal: Palette; p: number }) {
  const dark = blend(pal.accent2, isDark(pal.bg) ? pal.bg : "#22381c", 0.45), lite = blend(pal.accent2, "#f4ffd8", 0.22);
  return <g>
    {range(118).map((i) => { const t = i / 118; const g = Math.max(0, Math.min(1, (p * 1.12 - t) * 9)); if (!g) return null; const r = random(`iv${i}`); const [x, y, a] = arch(t, (r - 0.5) * 70); const side = i % 2 ? 1 : -1; return <At key={i} x={x} y={y} r={a + side * (38 + r * 70)} s={g}><Leaf l={62 + r * 50} w={20 + r * 14} fill={[dark, pal.accent2, lite][i % 3]} vein={dark} /></At>; })}
    {range(15).map((i) => { const t = 0.05 + i / 15.5; const g = Math.max(0, Math.min(1, (p * 1.2 - t - 0.1) * 6)); if (!g) return null; const [x, y] = arch(t, (random(`fv${i}`) - 0.5) * 90); return <At key={i} x={x} y={y} s={g} r={i * 40}><Rose r={24 + random(`fr${i}`) * 26} light={blend(pal.accent3, "#ffffff", 0.5)} dark={pal.accent3} seed={`${i}`} /></At>; })}
  </g>;
});
function Lights({ pal, frame, y, sag, seed }: { pal: Palette; frame: number; y: number; sag: number; seed: number }) {
  const n = 13; const pt = (i: number) => { const t = i / n; return [-20 + t * 1120, y + sag * 4 * t * (1 - t)] as const; }; const on = ramp(frame, 30, 80);
  return <g><path d={range(n + 1).map((i) => `${i ? "L" : "M"}${pt(i).join(" ")}`).join("")} fill="none" stroke={isDark(pal.bg) ? blend(pal.bg, "#000000", 0.4) : pal.ink} strokeWidth="4" />{range(n + 1).map((i) => { const [x, yy] = pt(i); const g = on * (0.72 + 0.28 * Math.sin(frame * 0.07 + i * 1.9 + seed)); return <g key={i} transform={`translate(${x} ${yy + 20})`}><circle r="46" fill={pal.accent} opacity={0.16 * g} /><circle r="24" fill={pal.accent} opacity={0.24 * g} /><rect x="-6" y="-19" width="12" height="12" fill={blend(pal.bg, "#000000", 0.4)} /><ellipse rx="11" ry="14" fill={blend(pal.accent, "#ffffff", 0.45 * g)} /></g>; })}</g>;
}
function Stage() {
  const pal = usePalette(); const { frame, index } = useWorld(); const p = Math.round(ramp(frame, 0, 96, (x) => x * (2 - x)) * 60) / 60; const s = 1 + Math.sin(index * 1.1) * 0.012;
  const back = blend(pal.bg2, pal.bg, 0.4);
  return <>
    <Fill style={{ background: `radial-gradient(ellipse at 50% 46%, ${blend(pal.bg2, pal.accent, 0.22)}, ${pal.bg2} 34%, ${pal.bg} 85%)` }} />
    <Layer>
      {range(8).map((i) => <ellipse key={i} cx={i * 160 - 20} cy={1500 + (i % 3) * 50} rx="170" ry={230 + (i % 2) * 90} fill={back} opacity="0.75" />)}
      <rect y="1700" width="1080" height="220" fill={blend(pal.accent2, pal.bg, 0.6)} />
      <g transform={`translate(${540 * (1 - s)} ${1720 * (1 - s)}) scale(${s})`}>
        <path d="M54 1740V640A486 486 0 0 1 1026 640V1740" fill={pal.surface} opacity={0.62} /><path d="M54 1740V640A486 486 0 0 1 1026 640V1740M92 1740V640A448 448 0 0 1 988 640V1740" fill="none" stroke={blend(pal.accent2, "#5b4630", 0.55)} strokeWidth="9" />
        <Ornament><Ivy pal={pal} p={p} /><g transform="translate(1080 0) scale(-1 1)"><Ivy pal={pal} p={p} /></g></Ornament>
      </g>
      <Ornament><Lights pal={pal} frame={frame} y={40} sag={74} seed={1} /><Lights pal={pal} frame={frame} y={150} sag={-34} seed={5} />
        {range(13).map((i) => <At key={i} x={i * 90} y={1930} r={-90 + (random(`g${i}`) - 0.5) * 50 + Math.sin(frame * 0.03 + i) * 2}><Branch length={150 + random(`gl${i}`) * 130} bend={20} leaves={7} size={70} stem={blend(pal.accent2, pal.bg, 0.4)} fill={pal.accent2} fill2={blend(pal.accent2, "#f4ffd8", 0.2)} width={0.24} seed={`${i}`} buds={i % 3 ? undefined : pal.accent3} /></At>)}
      </Ornament>
    </Layer>
    <Particles kind="fireflies" colors={[pal.accent, blend(pal.accent, "#ffffff", 0.4)]} count={26} />
  </>;
}
void mix;
export const art: TemplateArt = {
  theme: { reveal: "fade", exit: "fade", couple: "stacked", family: "letter", events: "list", venue: "stack", portrait: "oval", Divider: FlourishDivider },
  Stage, box: () => ({ x: 170, y: 400, w: 740, h: 1210 }),
};
