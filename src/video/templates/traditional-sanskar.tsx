import { memo } from "react";
import type { Palette } from "../../lib/types";
import { blend, Ornament, usePalette, useWorld, ramp, type TemplateArt } from "../engine/context";
import { Garland, Marigold } from "../primitives/flora";
import { archPath, petal, polar, range, scallop } from "../primitives/geometry";
import { Diya, Kalash } from "../primitives/objects";
import { DotsDivider } from "../primitives/ornament";
import { Particles } from "../primitives/particles";
import { At, Fill, Layer } from "../primitives/svg";

const PANEL = archPath(118, 330, 844, 1330, 300, 4);
const Base = memo(function Base({ pal }: { pal: Palette }) {
  return <Layer>
    <rect width="1080" height="1920" fill={pal.bg} />
    <g opacity="0.5">{range(28).map((i) => <path key={i} d={`M540 900L${polar(540, 900, 1500, i * (360 / 28)).join(" ")}L${polar(540, 900, 1500, (i + 0.5) * (360 / 28)).join(" ")}Z`} fill={pal.bg2} />)}</g>
    <path d={archPath(84, 286, 912, 1410, 320, 4)} fill={pal.accent} /><path d={archPath(98, 306, 884, 1376, 312, 4)} fill="none" stroke={pal.bg} strokeWidth="6" strokeDasharray="1 18" strokeLinecap="round" /><path d={PANEL} fill={pal.surface} /><path d={archPath(140, 366, 800, 1270, 286, 4)} fill="none" stroke={pal.accent2} strokeWidth="4" />
  </Layer>;
});
const Toran = memo(function Toran({ pal }: { pal: Palette }) {
  const deep = blend(pal.accent2, "#7a1a00", 0.45); const yellow = blend(pal.accent2, "#ffd23c", 0.72);
  return <g>
    <rect width="1080" height="34" fill={pal.accent} />
    {range(4).map((i) => <Garland key={i} x1={i * 270} y1={40} x2={i * 270 + 270} y2={40} sag={92} color={i % 2 ? yellow : pal.accent2} deep={deep} r={25} />)}
    {range(9).map((i) => <g key={i} transform={`translate(${i * 135} 34)`}>{[-20, 0, 20].map((a) => <g key={a} transform={`rotate(${180 + a})`}><path d={petal(54, a ? 104 : 124, 1)} fill={a ? pal.accent3 : blend(pal.accent3, "#ffffff", 0.14)} /><path d="M0 -10V-92" stroke={pal.surface} strokeWidth="2" opacity="0.5" /></g>)}<Marigold r={30} color={i % 2 ? pal.accent2 : yellow} deep={deep} /></g>)}
  </g>;
});
const Drop = memo(function Drop({ pal, n }: { pal: Palette; n: number }) {
  const deep = blend(pal.accent2, "#7a1a00", 0.45); const yellow = blend(pal.accent2, "#ffd23c", 0.72);
  return <g>{range(n).map((i) => <g key={i} transform={`translate(0 ${i * 40}) rotate(${i * 33})`}><Marigold r={26} color={i % 5 === 4 ? "#fff3d6" : i % 2 ? yellow : pal.accent2} deep={i % 5 === 4 ? yellow : deep} /></g>)}<g transform={`translate(0 ${n * 40 - 4}) rotate(180)`}><path d={petal(44, 90, 1)} fill={pal.accent3} /></g></g>;
});
function Rangoli({ pal, p, turn }: { pal: Palette; p: number; turn: number }) {
  const ring = (n: number, r: number, h: number, w: number, c: string, at: number) => { const q = Math.max(0, Math.min(1, p * 4 - at)); return range(n).map((i) => <path key={i} transform={`rotate(${(i * 360) / n}) translate(0 ${-r})`} d={petal(w, h * q, 0.7)} fill={c} opacity={q} />); };
  return <g transform={`rotate(${turn})`}><path d={scallop(430 * Math.min(1, p * 1.4), 32, 0.06)} fill={pal.surface} />{ring(32, 340, 70, 50, pal.accent, 2.2)}{ring(16, 250, 110, 84, pal.accent2, 1.6)}{ring(16, 246, 62, 44, pal.surface, 1.9)}{ring(16, 160, 84, 58, pal.accent3, 1)}{ring(8, 60, 110, 74, pal.accent, 0.4)}{ring(8, 56, 62, 36, pal.bg, 0.8)}<circle r={56} fill={pal.accent2} /><path d={scallop(34, 8, 0.14)} fill={pal.surface} /></g>;
}
function Stage() {
  const pal = usePalette(); const { frame, presence } = useWorld(); const hero = presence("opening", "closing"); const swing = (o: number) => Math.sin(frame * 0.035 + o) * 2.2;
  return <>
    <Base pal={pal} />
    <Ornament><Layer>
      <At x={540} y={1930}><Rangoli pal={pal} p={ramp(frame, 0, 80, (x) => x)} turn={frame * 0.08} /></At>
      <g opacity={hero}><At x={540} y={1690 + (1 - hero) * 120} s={0.98}><Kalash metal={blend(pal.accent2, "#e8b030", 0.65)} light="#ffe9a8" dark={blend(pal.accent2, "#5a2500", 0.55)} leafC={pal.accent3} husk="#8a5a2c" red={blend(pal.accent, "#b0101a", 0.6)} /></At></g>
      {[150, 930].map((x, i) => <At key={x} x={x} y={1770}><Diya s={150} clay={blend(pal.accent, "#6a2408", 0.3)} trim="#ffe08a" flame="#ffb52e" core="#fff6d0" flick={Math.sin(frame * 0.38 + i * 2)} /></At>)}
      {[40, 1040].map((x, i) => <g key={x} transform={`translate(${x} 60) rotate(${swing(i * 2)})`}><Drop pal={pal} n={23} /></g>)}
      {[270, 540, 810].map((x, i) => <g key={x} transform={`translate(${x} 60) rotate(${swing(i + 1) * 1.6})`}><Drop pal={pal} n={i === 1 ? 4 : 6} /></g>)}
      <Toran pal={pal} />
    </Layer></Ornament>
    <Particles kind="petals" colors={[pal.accent2, blend(pal.accent2, "#ffd23c", 0.7)]} count={12} />
  </>;
}
void Fill;
export const art: TemplateArt = {
  theme: { reveal: "zoom", exit: "lift", couple: "inline", family: "stacked", events: "timeline", venue: "triptych", portrait: "scallop", Divider: DotsDivider },
  Stage, box: (k) => k === "opening" || k === "closing" ? { x: 160, y: 580, w: 760, h: 780 } : { x: 160, y: 570, w: 760, h: 940 },
};
