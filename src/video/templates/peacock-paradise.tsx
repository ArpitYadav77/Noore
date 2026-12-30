import { memo } from "react";
import type { Palette } from "../../lib/types";
import { blend, isDark, mix, Ornament, ramp, usePalette, useWorld, type TemplateArt } from "../engine/context";
import { petal, range } from "../primitives/geometry";
import { PeacockBody, PeacockFeather } from "../primitives/objects";
import { LotusDivider } from "../primitives/ornament";
import { Particles } from "../primitives/particles";
import { At, Fill, Layer } from "../primitives/svg";

const Feather = memo(function Feather({ pal, l }: { pal: Palette; l: number }) {
  const night = isDark(pal.bg); const gold = night ? pal.accent : pal.accent2; const green = night ? pal.accent2 : pal.accent;
  return <PeacockFeather l={l} stem={blend(green, gold, 0.4)} barb={blend(green, night ? pal.bg : "#ffffff", night ? 0.25 : 0.1)} a={gold} b={green} c={pal.accent3} d={night ? pal.bg : "#0b1f3a"} />;
});
function Fan({ pal, open, shimmer }: { pal: Palette; open: number; shimmer: number }) {
  const rows: [number, number, number][] = [[17, 86, 860], [14, 80, 690], [11, 74, 520], [8, 66, 370]];
  return <g>{rows.map(([n, spread, l], k) => range(n).map((i) => { const u = (i / (n - 1)) * 2 - 1; return <g key={`${k}${i}`} transform={`rotate(${(u * spread * open + Math.sin(shimmer + i * 0.6 + k) * 0.7).toFixed(2)}) scale(${(0.55 + 0.45 * open).toFixed(3)})`}><Feather pal={pal} l={l} /></g>; }))}</g>;
}
function Stage() {
  const pal = usePalette(); const { frame, presence, index } = useWorld(); const hero = presence("opening", "closing"); const mid = presence("couple"); const open = ramp(frame, 8, 100); const y = mix(mix(2290, 2110, mid), 1880, hero);
  return <>
    <Fill style={{ background: `radial-gradient(ellipse at 50% 92%, ${blend(pal.bg2, pal.accent2, 0.35)}, ${pal.bg2} 35%, ${pal.bg} 78%)` }} />
    <Layer>
      <defs><pattern id="pp-scale" width="80" height="80" patternUnits="userSpaceOnUse"><g fill="none" stroke={pal.accent} strokeWidth="2" opacity="0.16"><path d="M0 40A40 40 0 0 1 80 40M-40 80A40 40 0 0 1 40 80A40 40 0 0 1 120 80M-40 0A40 40 0 0 1 40 0A40 40 0 0 1 120 0" /></g></pattern></defs><rect width="1080" height="1920" fill="url(#pp-scale)" />
      <g transform={`translate(540 ${y})`}><Fan pal={pal} open={open} shimmer={frame * 0.05} /></g>
      <Ornament>
        {[0, 1].map((s) => <g key={s} transform={s ? "translate(1080 0) scale(-1 1)" : undefined}>{[[-30, 128], [2, 146], [34, 162], [66, 176]].map(([x, a], i) => <g key={i} transform={`translate(${x - 40} -90) rotate(${a + Math.sin(frame * 0.03 + i) * 1.6 + Math.sin(index) * 2})`}><Feather pal={pal} l={(430 - i * 26) * ramp(frame, i * 6, 50 + i * 6)} /></g>)}</g>)}
        <g transform={`translate(540 ${y + 24}) scale(0.92)`} opacity={Math.max(hero, mid)}><PeacockBody a={blend(pal.accent3, isDark(pal.bg) ? pal.accent2 : "#0b3f7a", 0.3)} b={isDark(pal.bg) ? pal.accent2 : pal.accent} gold={isDark(pal.bg) ? pal.accent : pal.accent2} white="#ffffff" /></g>
        {range(9).map((i) => <At key={i} x={540 + (i - 4) * 124} y={1926}><path d={petal(110, 74, 0.6)} fill={blend(pal.bg2, pal.accent2, 0.4)} /><path d={petal(60, 42, 0.6)} fill={pal.accent} opacity="0.7" /></At>)}
      </Ornament>
    </Layer>
    <Particles kind="dust" colors={[pal.accent, pal.accent2]} count={40} />
  </>;
}
export const art: TemplateArt = {
  theme: { reveal: "letters", exit: "lift", couple: "stacked", family: "stacked", events: "list", venue: "triptych", portrait: "oval", Divider: LotusDivider },
  Stage, box: (k) => k === "opening" || k === "closing" ? { x: 120, y: 250, w: 840, h: 720 } : k === "couple" ? { x: 120, y: 260, w: 840, h: 900 } : { x: 120, y: 270, w: 840, h: 1060 },
};
