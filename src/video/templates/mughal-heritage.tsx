import { memo } from "react";
import type { Palette } from "../../lib/types";
import { alpha, blend, Ornament, ramp, usePalette, useWorld, type TemplateArt } from "../engine/context";
import { InlayFlower, Leaf } from "../primitives/flora";
import { archPath, range } from "../primitives/geometry";
import { FlourishDivider, Jaali } from "../primitives/ornament";
import { Particles } from "../primitives/particles";
import { At, Draw, Fill, Layer } from "../primitives/svg";

const ARCH = archPath(146, 190, 788, 1540, 440, 5);
const Marble = memo(function Marble({ pal }: { pal: Palette }) {
  return <Layer>
    <rect width="1080" height="1920" fill={blend(pal.bg2, pal.accent, 0.2)} />
    <Jaali id="mh-j" x={0} y={0} w={1080} h={1920} c={pal.bg2} size={90} sw={11} />
    <rect x="70" y="70" width="940" height="1780" fill={pal.bg} stroke={pal.accent3} strokeWidth="7" /><rect x="86" y="86" width="908" height="1748" fill="none" stroke={pal.accent} strokeWidth="2.5" />
    <g fill="none" stroke={pal.bg2} strokeWidth="3" opacity="0.6">{range(7).map((i) => <path key={i} d={`M${86} ${220 + i * 260}Q${360 + i * 40} ${140 + i * 270} ${560} ${300 + i * 250}T994 ${200 + i * 262}`} />)}</g>
    <path d={ARCH} fill={pal.surface} /><path d={ARCH} fill="none" stroke={pal.accent} strokeWidth="9" /><path d={archPath(128, 158, 824, 1592, 456, 5)} fill="none" stroke={pal.accent3} strokeWidth="4" />
  </Layer>;
});
/** Scrolling inlaid vine that fills one spandrel. */
const Vine = memo(function Vine({ pal, p }: { pal: Palette; p: number }) {
  const f = (at: number) => Math.max(0, Math.min(1, p * 3 - at));
  const leaves: [number, number, number][] = [[40, 180, 30], [70, 120, -50], [140, 62, 20], [210, 44, -30], [36, 262, 120], [66, 330, 60], [116, 196, 60], [180, 120, 130], [260, 60, 40], [30, 420, 100]];
  return <g>
    <Draw d="M34 520C10 380 60 300 40 220C20 120 110 40 240 50C330 58 380 34 420 26" p={f(0)} stroke={pal.accent} strokeWidth={5} /><Draw d="M40 220C90 260 150 220 136 160C124 116 170 96 200 120" p={f(0.7)} stroke={pal.accent} strokeWidth={4} />
    {leaves.map(([x, y, a], i) => <At key={i} x={x} y={y} r={a} s={f(0.5 + i * 0.1)}><Leaf l={54} w={17} fill={i % 2 ? pal.accent : blend(pal.accent, pal.bg, 0.3)} /></At>)}
    {([[96, 96, 50, 0], [206, 122, 32, 1], [330, 50, 32, 1], [44, 330, 34, 1], [138, 162, 24, 0], [38, 500, 26, 0]] as const).map(([x, y, r, k], i) => <At key={i} x={x} y={y} r={(1 - f(1 + i * 0.15)) * 120} s={f(1 + i * 0.15)}><InlayFlower r={r} a={k ? pal.accent3 : pal.accent2} b={k ? pal.accent2 : pal.accent3} c={pal.surface} n={k ? 5 : 8} /></At>)}
  </g>;
});
function Stage() {
  const pal = usePalette(); const { frame, index } = useWorld(); const p = Math.round(ramp(frame, 0, 90, (x) => x) * 45) / 45; const light = ((frame * 4.2) % 2600) - 700;
  return <>
    <Marble pal={pal} />
    <Ornament><Layer>
      <At x={96} y={96}><Vine pal={pal} p={p} /></At><At x={984} y={96} flip><Vine pal={pal} p={p} /></At>
      <g transform="translate(540 1762)">{range(9).map((i) => { const k = i - 4; return <At key={i} x={k * 82} y={Math.abs(k) % 2 ? -6 : 6} r={index * 60 * (i % 2 ? 1 : -1)} s={Math.max(0, Math.min(1, p * 2.4 - Math.abs(k) * 0.3))}><InlayFlower r={Math.abs(k) % 2 ? 24 : 36} a={Math.abs(k) % 2 ? pal.accent3 : pal.accent2} b={pal.accent} c={pal.surface} n={Math.abs(k) % 2 ? 5 : 8} /></At>; })}</g>
      {[107, 973].map((x) => range(6).map((i) => <At key={`${x}${i}`} x={x} y={760 + i * 170} s={Math.max(0, Math.min(1, p * 3 - 1 - i * 0.2))} r={index * 45}><InlayFlower r={i % 2 ? 12 : 17} a={i % 2 ? pal.accent : pal.accent2} b={pal.accent3} c={pal.surface} n={i % 2 ? 4 : 6} /></At>))}
    </Layer></Ornament>
    <Fill style={{ background: `linear-gradient(112deg, transparent 0, ${alpha("#ffffff", 0.34)} 220px, transparent 440px)`, backgroundRepeat: "no-repeat", backgroundSize: "700px 100%", backgroundPosition: `${light}px 0`, mixBlendMode: "soft-light" }} />
    <Particles kind="dust" colors={[pal.accent3, "#ffffff"]} count={26} />
  </>;
}
export const art: TemplateArt = {
  theme: { reveal: "letters", exit: "fade", couple: "stacked", family: "columns", events: "list", venue: "numeral", portrait: "arch", Divider: FlourishDivider },
  Stage, box: () => ({ x: 175, y: 500, w: 730, h: 1130 }),
};
