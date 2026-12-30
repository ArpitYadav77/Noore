import { memo } from "react";
import type { Palette } from "../../lib/types";
import { alpha, blend, mix, Ornament, ramp, usePalette, useWorld, type TemplateArt } from "../engine/context";
import { Cypress } from "../primitives/flora";
import { archPath, range } from "../primitives/geometry";
import { Palace } from "../primitives/objects";
import { DiamondDivider, Jaali } from "../primitives/ornament";
import { Particles } from "../primitives/particles";
import { At, Fill, Layer } from "../primitives/svg";

const Pavilion = memo(function Pavilion({ pal }: { pal: Palette }) { const w = blend(pal.surface, pal.accent, 0.1); return <Palace wall={w} shade={blend(w, pal.accent, 0.42)} dome={blend(pal.surface, "#ffffff", 0.4)} line={pal.accent} light={blend(pal.accent, pal.ink, 0.35)} lit={1} />; });
const Gate = memo(function Gate({ pal }: { pal: Palette }) {
  const a = archPath(70, 80, 940, 1900, 330, 5);
  return <Layer><defs><clipPath id="mg-c"><path clipRule="evenodd" d={`M0 0H1080V1920H0Z${a}`} /></clipPath></defs><path fillRule="evenodd" d={`M0 0H1080V1920H0Z${a}`} fill={pal.surface} /><Jaali id="mg-j" x={0} y={0} w={1080} h={420} c={alpha(pal.accent, 0.42)} size={64} sw={5} clip="url(#mg-c)" /><path d={a} fill="none" stroke={pal.accent} strokeWidth="9" /><path d={archPath(52, 56, 976, 1940, 344, 5)} fill="none" stroke={pal.accent} strokeWidth="3" /></Layer>;
});
function Stage() {
  const pal = usePalette(); const { frame, presence, t } = useWorld(); const dense = presence("family", "events", "venue", "portrait"); const H = mix(1330, 1510, dense); const glide = frame * 0.0042; const f = Math.min(1, frame / 40);
  const grass = pal.accent2, water = pal.accent3;
  // z 0 = horizon, 1 = at the viewer. Rows slide forward as the camera glides.
  const rows = range(7).map((i) => ((i / 7 + glide) % 1)).sort((a, b) => a - b);
  const sc = (z: number) => 0.13 + z * z * 1.5; const gy = (z: number) => H + z * z * (1960 - H) * 1.25;
  const pav = 0.5 + t * 0.06;
  return <>
    <Fill style={{ background: `linear-gradient(180deg, ${pal.bg} 0%, ${blend(pal.bg, pal.bg2, 0.5)} 45%, ${pal.bg2} ${(H / 1920) * 100}%)` }} />
    <Layer>
      <circle cx="540" cy={H - 250} r="280" fill="#fff6dc" opacity="0.4" /><circle cx="540" cy={H - 250} r="180" fill="#fff6dc" opacity="0.5" />
      <At x={540} y={H + 2} s={pav}><Pavilion pal={pal} /></At>
      <rect y={H} width="1080" height={1930 - H} fill={grass} /><path d={`M0 ${H}H1080V${H + 26}H0Z`} fill={blend(grass, pal.ink, 0.2)} />
      <path d={`M${540 - 62} ${H}H${540 + 62}L1010 1930H70Z`} fill={blend(pal.surface, pal.accent, 0.12)} /><path d={`M${540 - 40} ${H}H${540 + 40}L850 1930H230Z`} fill={water} />
      <g opacity="0.34" transform={`translate(540 ${H}) scale(${pav * 0.9} ${-pav * 0.66})`}><g clipPath="url(#mg-w)"><Pavilion pal={pal} /></g></g>
      <defs><clipPath id="mg-w"><path d="M-60 0H60L330 -760H-330Z" /></clipPath></defs>
      {range(10).map((i) => { const z = ((i / 10 + glide * 1.6) % 1); const y = gy(z); const w = 40 + ((y - H) / (1930 - H)) * 268; return <path key={i} d={`M${540 - w * 0.7} ${y}Q540 ${y + 8 * z} ${540 + w * 0.7} ${y}`} stroke="#ffffff" strokeWidth={1 + z * 4} fill="none" opacity={0.36 * z} />; })}
      {rows.map((z) => { const s = sc(z), y = gy(z), k = (y - H) / (1930 - H); const off = 84 + k * 520; const o = Math.min(1, z * 6) * f; return <g key={z} opacity={o}><Ornament>{[-1, 1].map((d) => <g key={d}><At x={540 + d * (off + 150 * s * 2.2)} y={y} s={s * 1.15}><Cypress h={520} fill={blend(grass, pal.ink, 0.42)} shade={pal.ink} /></At><At x={540 + d * off} y={y} s={s}><rect x="-50" y="-58" width="100" height="58" rx="10" fill={blend(pal.surface, pal.accent, 0.3)} /><circle cy="-92" r="66" fill={blend(grass, pal.ink, 0.12)} />{range(7).map((q) => <circle key={q} cx={Math.cos(q * 2.4) * 40} cy={-94 + Math.sin(q * 2.4) * 40} r="11" fill={q % 2 ? pal.bg2 : pal.surface} />)}</At></g>)}
        <g transform={`translate(540 ${y}) scale(${s})`}><ellipse rx="54" ry="12" fill={blend(pal.surface, pal.accent, 0.25)} />{range(9).map((q) => { const u = (frame * 0.034 + q / 9) % 1; const d = (q % 3) - 1; return <circle key={q} cx={d * u * 60} cy={-210 * 4 * u * (1 - u) * (d ? 0.8 : 1)} r={7 - u * 3} fill="#ffffff" opacity={0.9 - u * 0.5} />; })}<path d="M0 0V-190" stroke="#ffffff" strokeWidth="6" opacity="0.5" /></g></Ornament></g>; })}
    </Layer>
    <Gate pal={pal} />
    <Particles kind="petals" colors={[pal.bg2, pal.surface]} count={10} /><Fill style={{ opacity: 1 - ramp(frame, 0, 22), background: pal.surface }} />
  </>;
}
export const art: TemplateArt = {
  theme: { reveal: "rise", exit: "zoom", couple: "stacked", family: "columns", events: "list", venue: "stack", portrait: "arch", Divider: DiamondDivider },
  Stage, box: (k) => k === "opening" || k === "couple" || k === "closing" ? { x: 150, y: 300, w: 780, h: 640 } : { x: 150, y: 300, w: 780, h: 830 },
};
