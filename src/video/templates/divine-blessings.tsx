import { memo } from "react";
import type { Palette } from "../../lib/types";
import { alpha, blend, isDark, mix, Ornament, ramp, usePalette, useWorld, type TemplateArt } from "../engine/context";
import { Lotus } from "../primitives/flora";
import { range } from "../primitives/geometry";
import { Bell, Diya, SunRays, Temple } from "../primitives/objects";
import { LotusDivider, Mandala } from "../primitives/ornament";
import { Particles } from "../primitives/particles";
import { At, Fill, Layer } from "../primitives/svg";

const Shrine = memo(function Shrine({ pal }: { pal: Palette }) { const night = isDark(pal.bg); const w = night ? blend(pal.bg2, pal.accent2, 0.28) : blend(pal.accent, pal.surface, 0.3); return <Temple wall={w} shade={blend(w, night ? pal.bg : pal.ink, 0.34)} line={night ? pal.accent : pal.ink} flag={pal.accent2} light={night ? pal.accent : "#ffe9b0"} />; });
const Halo = memo(function Halo({ pal }: { pal: Palette }) { return <Mandala size={1240} stroke={pal.accent} fill={alpha(pal.surface, 0.3)} sw={2.6} variant={1} core={false} />; });
function Stage() {
  const pal = usePalette(); const { frame, presence, t } = useWorld(); const hero = presence("opening", "closing"); const bloom = Math.round(ramp(frame, 60, 170, (x) => x) * 40) / 40;
  const swing = (o: number, a = 5) => Math.sin(frame * 0.055 + o) * a * (0.5 + 0.5 * Math.abs(Math.cos(frame * 0.006 + o)));
  return <>
    <Fill style={{ background: `linear-gradient(180deg, ${pal.bg} 0%, ${blend(pal.bg, pal.bg2, 0.35)} 48%, ${pal.bg2} 100%)` }} />
    <Layer>
      <g transform={`translate(540 ${mix(900, 1180, hero)})`}><circle r="560" fill={pal.surface} opacity="0.4" /><g transform={`rotate(${frame * 0.05})`} opacity="0.32"><SunRays r={1300} n={36} c={pal.surface} inner={0.3} /></g><g transform={`rotate(${-frame * 0.07}) scale(${ramp(frame, 0, 80)})`} opacity={mix(0.26, 0.5, hero)}><Halo pal={pal} /></g></g>
      <g transform={`translate(540 ${mix(2700, 1800, hero)}) scale(0.8)`}><Shrine pal={pal} /></g>
      <path d={`M0 1786Q540 1730 1080 1786V1920H0Z`} fill={blend(pal.accent, pal.ink, 0.5)} />
      <Ornament>
        <g opacity={1 - hero} transform={`translate(540 ${1800 + hero * 160})`}><Lotus r={270} open={Math.max(0.12, bloom)} light={blend(pal.accent3, "#ffffff", 0.78)} dark={blend(pal.accent3, "#ffffff", 0.24)} line={pal.accent3} /></g>
        {range(9).map((i) => { const k = i - 4; return <At key={i} x={540 + k * 124} y={1846 - Math.abs(k) * 5 + 14}><Diya s={92} clay={blend(pal.accent, "#5a1c08", 0.4)} trim={pal.accent2} flame={pal.accent2} core="#fff4cf" flick={Math.sin(frame * 0.33 + i * 1.7)} /></At>; })}
        {[[92, 250, 104, 0], [222, 120, 78, 1], [858, 120, 78, 2.2], [988, 250, 104, 3.1]].map(([x, rope, s, o]) => <g key={x} transform={`translate(${x} -10)`}><Bell rope={rope} s={s} swing={swing(o)} metal={blend(pal.accent2, "#c98a1e", 0.6)} light="#ffe6a0" dark={blend(pal.accent2, "#5a2c00", 0.62)} /></g>)}
      </Ornament>
    </Layer>
    <Particles kind="dust" colors={[pal.accent2, "#fff1c4"]} count={46} opacity={0.6 + t * 0.4} />
  </>;
}
export const art: TemplateArt = {
  theme: { reveal: "blur", exit: "fade", couple: "stacked", family: "stacked", events: "list", venue: "triptych", portrait: "scallop", Divider: LotusDivider },
  Stage, box: (k) => k === "opening" || k === "closing" ? { x: 130, y: 380, w: 820, h: 650 } : { x: 130, y: 430, w: 820, h: 1040 },
};
