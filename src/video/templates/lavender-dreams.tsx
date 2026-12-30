import { memo } from "react";
import { random } from "remotion";
import type { Palette } from "../../lib/types";
import { alpha, blend, mix, Ornament, useParticlesOn, usePalette, useWorld, type TemplateArt } from "../engine/context";
import { LavenderStem } from "../primitives/flora";
import { range } from "../primitives/geometry";
import { Butterfly } from "../primitives/objects";
import { SprigDivider } from "../primitives/ornament";
import { At, Fill, Layer } from "../primitives/svg";

const Field = memo(function Field({ pal }: { pal: Palette }) {
  const soil = blend(pal.accent3, pal.accent, 0.35);
  return <g>
    <path d="M-40 1260Q220 1110 480 1210T1120 1150V1500H-40Z" fill={blend(pal.accent2, pal.bg, 0.62)} /><path d="M-40 1330Q300 1200 640 1310T1120 1260V1500H-40Z" fill={blend(pal.accent2, pal.bg, 0.4)} />
    <rect x="-40" y="1360" width="1160" height="600" fill={soil} />
    {range(15).map((i) => { const k = i - 7; const x0 = 540 + k * 46, x1 = 540 + k * 250; return <g key={i}><path d={`M${x0 - 13} 1360L${x1 - 86} 1930H${x1 + 86}L${x0 + 13} 1360Z`} fill={i % 2 ? pal.accent : blend(pal.accent, pal.accent2, 0.35)} /><path d={`M${x0 - 5} 1360L${x1 - 56} 1930H${x1 + 4}L${x0 + 3} 1360Z`} fill={pal.accent2} opacity="0.55" /></g>; })}
    <rect x="-40" y="1356" width="1160" height="120" fill="url(#ld-mist)" />
  </g>;
});
const Stem = memo(LavenderStem);
function Stage() {
  const pal = usePalette(); const { frame, t, index } = useWorld(); const on = useParticlesOn(); const gust = Math.sin(index * Math.PI) * 6;
  return <>
    <Fill style={{ background: `linear-gradient(180deg, ${blend(pal.bg, pal.accent2, 0.28 * (1 - t))} 0%, ${pal.bg} 34%, ${blend(pal.bg2, "#ffd9a8", 0.35 * t)} 66%)` }} />
    <Layer>
      <defs><linearGradient id="ld-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={pal.bg2} stopOpacity="0.85" /><stop offset="1" stopColor={pal.bg2} stopOpacity="0" /></linearGradient><radialGradient id="ld-sun"><stop offset="0" stopColor="#fffaf0" /><stop offset="0.3" stopColor="#fff1d8" stopOpacity="0.8" /><stop offset="1" stopColor="#fff1d8" stopOpacity="0" /></radialGradient></defs>
      <circle cx="760" cy={mix(1300, 980, t)} r="380" fill="url(#ld-sun)" /><g transform={`translate(${Math.sin(index) * 14} 0) scale(1.02)`}><Field pal={pal} /></g>
    </Layer>
    <Ornament><Layer>
      {range(26).map((i) => { const r = random(`ld${i}`); const x = -16 + i * 44 + r * 22; const edge = Math.abs(x - 540) / 540; const h = 230 + r * 150 + edge * edge * 620; return <At key={i} x={x} y={1960} r={Math.sin(frame * 0.032 + x * 0.006) * 3.4 + gust + (x - 540) * 0.008}><Stem h={h} stem={blend(pal.accent3, pal.ink, 0.12)} a={pal.accent} b={blend(pal.accent, pal.accent2, 0.7)} seed={`${i % 6}`} /></At>; })}
      {on && range(5).map((i) => { const u = ((frame * (0.0014 + i * 0.0003) + i * 0.23) % 1.2) - 0.1; const y = 1330 - u * 1300; return <At key={i} x={i % 2 ? 980 + Math.sin(frame * 0.02 + i) * 70 : 96 + Math.sin(frame * 0.022 + i) * 64} y={y} r={Math.sin(frame * 0.04 + i) * 18}><Butterfly s={26 + i * 5} a={alpha(i % 2 ? pal.accent2 : pal.accent, 0.85)} b={pal.accent} flap={frame * 0.24 + i} /></At>; })}
    </Layer></Ornament>
  </>;
}
export const art: TemplateArt = {
  theme: { reveal: "wipe", exit: "blur", couple: "offset", family: "letter", events: "list", venue: "stack", portrait: "circle", Divider: SprigDivider },
  Stage, box: () => ({ x: 110, y: 170, w: 860, h: 1090 }),
};
