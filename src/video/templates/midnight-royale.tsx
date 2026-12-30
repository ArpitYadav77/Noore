import { memo } from "react";
import { random } from "remotion";
import type { Palette } from "../../lib/types";
import { alpha, blend, mix, Ornament, ramp, useParticlesOn, usePalette, useWorld, type TemplateArt } from "../engine/context";
import { range, wave } from "../primitives/geometry";
import { Lantern, Moon, Palace } from "../primitives/objects";
import { StarDivider } from "../primitives/ornament";
import { Particles } from "../primitives/particles";
import { At, Fill, Layer } from "../primitives/svg";

const Building = memo(function Building({ pal, lit }: { pal: Palette; lit: number }) {
  const w = blend(pal.accent3, pal.ink, 0.62);
  return <Palace wall={w} shade={blend(w, pal.bg, 0.42)} dome={blend(pal.ink, pal.accent, 0.22)} line={pal.accent} light={pal.accent} lit={lit} />;
});
function Stage() {
  const pal = usePalette(); const { frame, presence, t } = useWorld(); const on = useParticlesOn();
  const dense = presence("family", "events", "venue", "portrait"); const horizon = mix(1600, 1750, dense); const s = mix(0.96, 0.8, dense); const lit = Math.round(ramp(frame, 10, 90, (x) => x) * 24) / 24;
  return <>
    <Fill style={{ background: `linear-gradient(180deg, ${pal.bg} 0%, ${pal.surface} 40%, ${pal.bg2} 72%, ${blend(pal.bg2, pal.accent2, 0.4)} ${(horizon / 1920) * 100}%)` }} />
    <Particles kind="stars" colors={["#ffffff", pal.accent]} count={90} />
    <Layer>
      <At x={mix(180, 900, t)} y={190 - Math.sin(t * Math.PI) * 70} s={0.46}><Moon r={120} c={blend(pal.ink, "#ffffff", 0.3)} glow={pal.ink} crater={pal.muted} /></At>
      <path d={`M0 ${horizon}V${horizon - 96}Q150 ${horizon - 190} 320 ${horizon - 110}T640 ${horizon - 120}T930 ${horizon - 130}T1080 ${horizon - 100}V${horizon}Z`} fill={blend(pal.bg2, pal.bg, 0.35)} />
      <At x={540} y={horizon} s={s}><Building pal={pal} lit={lit} /></At>
      <rect x="0" y={horizon} width="1080" height={1920 - horizon} fill={blend(pal.bg, pal.bg2, 0.4)} />
      <g transform={`translate(540 ${horizon}) scale(${s} ${-s * 0.62})`} opacity="0.3"><Building pal={pal} lit={lit} /></g>
      {range(9).map((i) => <path key={i} d={wave(1080, horizon + 16 + i * i * 4.6, 2 + i * 0.7, 260 + i * 40, frame * 0.04 + i, horizon + 20 + i * i * 4.6 + 3)} fill={alpha(pal.accent, 0.12)} />)}
    </Layer>
    <Ornament>{on && <Layer>{range(15).map((i) => {
      const r = (k: string) => random(`mr${k}${i}`); const depth = r("d"); const y = 1960 - ((r("y") * 2100 + frame * (0.9 + depth * 1.7)) % 2150); const x = r("x") * 1080 + Math.sin(frame * 0.012 + i) * 34;
      // Lanterns stay near the edges while there is text to read.
      const edge = x < 540 ? mix(x, x * 0.32, 0.86) : mix(x, 1080 - (1080 - x) * 0.32, 0.86);
      return <At key={i} x={edge} y={y} s={0.42 + depth * 0.75} o={0.55 + depth * 0.45}><Lantern s={58} glow={pal.accent2} paper={blend(pal.accent, "#ffffff", 0.35)} /></At>;
    })}</Layer>}</Ornament>
  </>;
}
export const art: TemplateArt = {
  theme: { reveal: "blur", exit: "lift", caps: true, tracking: 0.05, foil: true, couple: "stacked", family: "columns", events: "list", venue: "numeral", portrait: "arch", Divider: StarDivider },
  Stage, box: (k) => k === "opening" || k === "couple" || k === "closing" ? { x: 120, y: 270, w: 840, h: 680 } : { x: 120, y: 260, w: 840, h: 950 },
};
