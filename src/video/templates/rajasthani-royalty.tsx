import { memo } from "react";
import type { Palette } from "../../lib/types";
import { blend, mix, Ornament, ramp, usePalette, useWorld, type TemplateArt } from "../engine/context";
import { archPath, domePath, range } from "../primitives/geometry";
import { Camel, Elephant } from "../primitives/objects";
import { BlockDivider } from "../primitives/ornament";
import { Particles } from "../primitives/particles";
import { At, Fill, Layer } from "../primitives/svg";

/** One bay of a Hawa Mahal style facade, 270 wide. Repeats sideways. */
const Bay = memo(function Bay({ pal }: { pal: Palette }) {
  const wall = pal.bg2, trim = blend(pal.surface, pal.bg, 0.25), dark = blend(pal.ink, pal.bg2, 0.25);
  return <g>{range(4).map((r) => <g key={r} transform={`translate(0 ${r * 262})`}>
    <rect width="271" height="262" fill={wall} /><path d="M52 206L70 262H200L218 206Z" fill={blend(wall, pal.ink, 0.12)} /><rect x="44" y="92" width="182" height="116" fill={blend(wall, pal.surface, 0.24)} />
    {[60, 113, 166].map((x) => <g key={x}><path d={archPath(x, 106, 44, 92, 34, 3)} fill={r === 1 && x === 113 ? pal.accent2 : dark} /><path d={archPath(x, 106, 44, 92, 34, 3)} fill="none" stroke={trim} strokeWidth="4" /></g>)}
    <path d={domePath(135, 92, 200, 84)} fill={blend(wall, pal.surface, 0.42)} /><path d="M135 10V-4" stroke={pal.accent2} strokeWidth="5" /><rect x="34" y="86" width="202" height="11" fill={trim} /><rect x="34" y="204" width="202" height="9" fill={trim} />
    {[8, 250].map((x) => <path key={x} d={archPath(x - 4, 120, 20, 60, 16, 2)} fill={dark} opacity="0.75" />)}<g fill={trim}>{range(9).map((i) => <circle key={i} cx={15 + i * 30} cy={246} r="4" />)}</g>
  </g>)}</g>;
});
const Panel = memo(function Panel({ pal }: { pal: Palette }) {
  const dots = (x: number, y: number, c: string) => <g fill={c}><circle cx={x} cy={y} r="6" />{range(6).map((i) => <circle key={i} cx={x + Math.cos(i * 1.047) * 16} cy={y + Math.sin(i * 1.047) * 16} r="3.4" />)}</g>;
  return <g>
    <rect x="80" y="170" width="920" height="1080" fill={pal.ink} opacity="0.18" transform="translate(12 16)" /><rect x="80" y="170" width="920" height="1080" fill={pal.accent} /><rect x="138" y="228" width="804" height="964" fill={pal.surface} /><rect x="130" y="220" width="820" height="980" fill="none" stroke={pal.accent2} strokeWidth="5" />
    {range(19).map((i) => <g key={i}>{dots(108 + i * 48, 198, i % 2 ? pal.accent2 : pal.surface)}{dots(108 + i * 48, 1222, i % 2 ? pal.accent2 : pal.surface)}</g>)}{range(20).map((i) => <g key={i}>{dots(108, 248 + i * 49, i % 2 ? pal.surface : pal.accent2)}{dots(972, 248 + i * 49, i % 2 ? pal.surface : pal.accent2)}</g>)}
    {range(12).map((i) => <path key={i} d={`M${64 + i * 79.4} 110H${64 + (i + 1) * 79.4}V170A39.7 39.7 0 0 1 ${64 + i * 79.4} 170Z`} fill={i % 2 ? pal.accent2 : pal.accent3} />)}<rect x="56" y="96" width="968" height="18" fill={pal.accent} />
  </g>;
});
function Stage() {
  const pal = usePalette(); const { frame, index, presence } = useWorld(); const x = -(frame * 0.9) % 270; const drop = (1 - ramp(frame, 0, 44)) * -1500; const end = presence("closing");
  return <>
    <Fill style={{ background: `linear-gradient(180deg, ${pal.bg}, ${blend(pal.bg, pal.surface, 0.5)} 70%)` }} />
    <Layer>
      <g transform={`translate(${x} 380)`}>{range(5).map((i) => <At key={i} x={i * 270} y={0}><Bay pal={pal} /></At>)}</g>
      <path d={`M0 1500Q260 ${1410 + Math.sin(index) * 20} 560 1470T1080 1430V1920H0Z`} fill={blend(pal.accent2, pal.surface, 0.42)} />
      <g opacity="0.9" transform={`translate(${mix(1300, -500, (frame % 900) / 900)} 1520) scale(-0.72 0.72)`}><Camel skin={blend(pal.accent2, pal.ink, 0.45)} cloth={pal.accent3} gold={pal.surface} /><At x={-300} y={4}><Camel skin={blend(pal.accent2, pal.ink, 0.5)} cloth={pal.accent} gold={pal.surface} /></At></g>
      <path d="M0 1700Q300 1600 700 1690T1080 1650V1920H0Z" fill={blend(pal.accent2, pal.surface, 0.18)} />
      <Ornament><At x={mix(mix(-260, 560, ramp(frame, 0, 150, (v) => v)), 540, end) + Math.sin(frame * 0.012) * 26} y={1812} s={0.73}><Elephant step={frame * 0.11} skin={blend("#8d8790", pal.ink, 0.12)} shade={blend("#6e6873", pal.ink, 0.2)} cloth={pal.accent} trim={pal.accent3} gold={blend(pal.accent2, "#ffd46a", 0.5)} line="#2a1a22" /></At></Ornament>
      <rect x="0" y="1838" width="1080" height="82" fill={pal.accent} />{range(18).map((i) => <path key={i} d={`M${i * 60} 1919L${i * 60 + 30} 1846L${i * 60 + 60} 1919Z`} fill={i % 2 ? pal.accent2 : pal.accent3} />)}
      <g transform={`translate(0 ${drop})`}><Panel pal={pal} /></g>
    </Layer>
    <Particles kind="petals" colors={[pal.accent, pal.accent2, pal.surface]} count={14} />
  </>;
}
export const art: TemplateArt = {
  theme: { reveal: "zoom", exit: "left", couple: "stacked", family: "stacked", events: "timeline", venue: "triptych", portrait: "square", Divider: BlockDivider },
  Stage, box: () => ({ x: 160, y: 262, w: 760, h: 900 }),
};
