import { memo } from "react";
import type { Palette } from "../../lib/types";
import { blend, Ornament, usePalette, useWorld, type TemplateArt } from "../engine/context";
import { Branch, Rose } from "../primitives/flora";
import { range } from "../primitives/geometry";
import { SprigDivider } from "../primitives/ornament";
import { Particles } from "../primitives/particles";
import { At, Fill, Layer } from "../primitives/svg";

/** Grows out of a corner at (0,0) towards the lower right. */
const Bouquet = memo(function Bouquet({ pal, open }: { pal: Palette; open: number }) {
  const g = { stem: blend(pal.accent3, "#2a3018", 0.3), fill: pal.accent3, fill2: blend(pal.accent3, pal.bg, 0.35) };
  const pale = blend(pal.accent2, pal.bg, 0.55);
  return (
    <g>
      {/* Painted shadows. A filter over the whole frame would triple the render time. */}
      <defs><radialGradient id="fl-sh"><stop offset="0.55" stopColor={pal.ink} stopOpacity="0.2" /><stop offset="0.8" stopColor={pal.ink} stopOpacity="0.09" /><stop offset="1" stopColor={pal.ink} stopOpacity="0" /></radialGradient></defs>
      <g fill="url(#fl-sh)" opacity={Math.max(0, open * 2 - 1)}><circle cx="158" cy="164" r="226" /><circle cx="90" cy="374" r="146" /><circle cx="356" cy="92" r="132" /><circle cx="302" cy="288" r="102" /><circle cx="58" cy="520" r="74" /><circle cx="490" cy="70" r="70" /></g>
      <At x={120} y={150} r={8}><Branch {...g} length={520} bend={70} leaves={11} size={118} grow={open} seed="1" buds={pal.accent2} /></At>
      <At x={130} y={120} r={-12}><Branch {...g} length={500} bend={-40} leaves={9} size={96} grow={open} seed="2" /></At>
      <At x={110} y={150} r={82}><Branch {...g} length={470} bend={-50} leaves={9} size={116} grow={open} seed="3" buds={pal.accent} /></At>
      <At x={140} y={140} r={102}><Branch {...g} length={470} bend={50} leaves={8} size={98} grow={open} seed="4" /></At>
      <At x={170} y={190} r={45}><Branch {...g} length={400} bend={20} leaves={7} size={104} grow={open} seed="5" buds={pal.accent2} /></At>
      <At x={350} y={80} r={20}><Rose r={104} light={pale} dark={pal.accent2} seed="a" open={open} /></At>
      <At x={84} y={362} r={-10}><Rose r={116} light={pal.accent2} dark={pal.accent} seed="b" open={open} /></At>
      <At x={150} y={150}><Rose r={186} light={blend(pal.accent2, pal.bg, 0.3)} dark={pal.accent} seed="c" open={open} /></At>
      <At x={296} y={278} r={40}><Rose r={78} light={pal.bg} dark={pal.accent2} seed="d" open={open} /></At>
      <At x={486} y={62}><Rose r={52} light={pal.accent2} dark={pal.accent} seed="e" open={open} /></At>
      <At x={54} y={512}><Rose r={56} light={pale} dark={pal.accent2} seed="f" open={open} /></At>
    </g>
  );
});
function Stage() {
  const pal = usePalette(); const { frame, index } = useWorld(); const sway = Math.sin(frame * 0.022) * 1.3;
  const even = Math.abs(1 - (index % 2)); const start = Math.min(1, frame / 46);
  const q = (v: number) => Math.round(v * 60) / 60;
  const corner = (x: number, y: number, sx: number, sy: number, k: number, v: number) => v > 0.02 && <g key={k} transform={`translate(${x} ${y}) scale(${sx} ${sy}) rotate(${sway * (k % 2 ? 1 : -1) - (1 - v) * 10}) scale(${0.72 + v * 0.28})`} opacity={Math.max(0, Math.min(1, v * 2.4 - 0.4))}><Bouquet pal={pal} open={q(v)} /></g>;
  return <>
    <Fill style={{ background: `radial-gradient(ellipse at 50% 45%, ${pal.surface}, ${pal.bg} 55%, ${pal.bg2})` }} />
    <Layer><g fill="none" stroke={pal.accent} opacity="0.55"><rect x="54" y="54" width="972" height="1812" strokeWidth="3" /><rect x="70" y="70" width="940" height="1780" strokeWidth="1.2" /></g></Layer>
    <Ornament><Layer>
      {corner(0, 0, 1, 1, 1, even * start)}{corner(1080, 1920, -1, -1, 2, even * start)}
      {corner(1080, 0, -1, 1, 3, 1 - even)}{corner(0, 1920, 1, -1, 4, 1 - even)}
    </Layer></Ornament>
    <Particles kind="petals" colors={[pal.accent2, blend(pal.accent2, pal.bg, 0.5), pal.accent]} count={16} />
  </>;
}
void range;
export const art: TemplateArt = {
  theme: { reveal: "wipe", exit: "fade", couple: "offset", family: "stacked", events: "list", venue: "stack", portrait: "oval", Divider: SprigDivider },
  Stage, box: (k) => k === "events" ? { x: 110, y: 470, w: 860, h: 980 } : { x: 110, y: 440, w: 860, h: k === "couple" ? 930 : 1040 },
};
