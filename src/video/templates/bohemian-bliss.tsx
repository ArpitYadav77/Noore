import { memo } from "react";
import type { Palette } from "../../lib/types";
import { blend, mix, Ornament, ramp, usePalette, useWorld, type TemplateArt } from "../engine/context";
import { Branch, Pampas } from "../primitives/flora";
import { range, roundArch } from "../primitives/geometry";
import { SunRays } from "../primitives/objects";
import { DotsDivider } from "../primitives/ornament";
import { At, Fill, Layer } from "../primitives/svg";

const Paper = memo(function Paper({ d, fill, y }: { d: string; fill: string; y: number }) { return <g transform={`translate(0 ${y})`}><path d={d} fill="#2b140a" opacity="0.13" transform="translate(10 16)" /><path d={d} fill={fill} /></g>; });
const Ground = memo(function Ground({ pal }: { pal: Palette }) {
  return <g><path d="M0 1700Q300 1590 620 1690T1080 1650V1920H0Z" fill={pal.accent2} /><path d="M0 1800Q340 1690 700 1790T1080 1760V1920H0Z" fill={pal.accent} />{range(16).map((i) => <circle key={i} cx={40 + i * 68} cy={1868 + (i % 2) * 18} r="6" fill={pal.bg} opacity="0.7" />)}</g>;
});
function Stage() {
  const pal = usePalette(); const { frame, index, last } = useWorld(); const rise = (i: number) => (1 - ramp(frame, i * 8, 40 + i * 8)) * 1500; const t = index / Math.max(1, last); const sway = (o: number) => Math.sin(frame * 0.03 + o) * 16;
  const sx = mix(190, 890, t), sy = 330 - Math.sin(t * Math.PI) * 140;
  return <>
    <Fill style={{ background: pal.bg }} />
    <Layer>
      <g transform={`translate(${sx} ${sy})`}><circle r="150" fill={pal.accent2} /><g transform={`rotate(${frame * 0.12})`}><SunRays r={232} n={28} c={pal.accent2} inner={0.74} /></g><circle r="112" fill={blend(pal.accent2, pal.bg, 0.35)} /></g>
      <Paper d={roundArch(14, 210, 1052, 1720)} fill={pal.accent3} y={rise(0)} /><Paper d={roundArch(54, 262, 972, 1680)} fill={pal.accent} y={rise(1)} /><Paper d={roundArch(94, 314, 892, 1620)} fill={pal.accent2} y={rise(2)} /><Paper d={roundArch(134, 366, 812, 1580)} fill={pal.surface} y={rise(3)} />
      <g transform={`translate(0 ${rise(3)})`}><path d={roundArch(160, 396, 760, 1550)} fill="none" stroke={pal.accent} strokeWidth="3" strokeDasharray="2 16" strokeLinecap="round" /></g>
      <Ground pal={pal} />
    </Layer>
    <Ornament><Layer>
      {[[60, 1820, 860, 0], [150, 1850, 640, 1.2], [-10, 1840, 620, 2.4]].map(([x, y, h, o]) => <At key={x} x={x} y={y}><Pampas h={h * ramp(frame, 20, 70)} color={blend(pal.accent, pal.bg, 0.35)} tip={blend(pal.bg2, "#fff6e6", 0.45)} sway={sway(o) - 26} seed={`a${o}`} /></At>)}
      {[[1020, 1820, 820, 0.5], [930, 1850, 560, 1.7], [1096, 1840, 640, 2.9]].map(([x, y, h, o]) => <At key={x} x={x} y={y} flip><Pampas h={h * ramp(frame, 26, 76)} color={blend(pal.accent, pal.bg, 0.35)} tip={blend(pal.bg2, "#fff6e6", 0.45)} sway={sway(o) - 26} seed={`b${o}`} /></At>)}
      <At x={250} y={1840} r={-70}><Branch length={330} bend={40} leaves={9} size={92} width={0.22} stem={pal.ink} fill={pal.accent3} fill2={blend(pal.accent3, pal.bg, 0.3)} /></At><At x={830} y={1840} r={-110}><Branch length={330} bend={-40} leaves={9} size={92} width={0.22} stem={pal.ink} fill={pal.accent3} fill2={blend(pal.accent3, pal.bg, 0.3)} seed="q" /></At>
    </Layer></Ornament>
  </>;
}
export const art: TemplateArt = {
  theme: { reveal: "rise", exit: "lift", couple: "inline", family: "columns", events: "timeline", venue: "calendar", portrait: "arch", Divider: DotsDivider },
  Stage, box: () => ({ x: 170, y: 540, w: 740, h: 960 }),
};
