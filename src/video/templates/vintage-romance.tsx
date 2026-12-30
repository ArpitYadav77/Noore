import { memo } from "react";
import { Sequence } from "remotion";
import type { Palette } from "../../lib/types";
import { alpha, blend, easeInOut, mix, Ornament, ramp, useInvitation, usePalette, useWorld, type SceneProps, type TemplateArt } from "../engine/context";
import { fontStack } from "../engine/fonts";
import { FitBox } from "../engine/text";
import { Branch, Rose } from "../primitives/flora";
import { range, scallop } from "../primitives/geometry";
import { FlourishDivider } from "../primitives/ornament";
import { At, Fill, Layer } from "../primitives/svg";
import { Opening } from "../scenes/blocks";
import { useCopy } from "../scenes/copy";

const lace = () => { const [x0, y0, x1, y1, r] = [84, 110, 996, 1810, 19]; const nx = 24, ny = 45; const sx = (x1 - x0) / nx, sy = (y1 - y0) / ny; let d = `M${x0} ${y0}`; for (let i = 1; i <= nx; i++) d += `A${r} ${r} 0 0 1 ${x0 + i * sx} ${y0}`; for (let i = 1; i <= ny; i++) d += `A${r} ${r} 0 0 1 ${x1} ${y0 + i * sy}`; for (let i = nx - 1; i >= 0; i--) d += `A${r} ${r} 0 0 1 ${x0 + i * sx} ${y1}`; for (let i = ny - 1; i >= 0; i--) d += `A${r} ${r} 0 0 1 ${x0} ${y0 + i * sy}`; return d + "Z"; };
const LACE = lace();
const Letter = memo(function Letter({ pal }: { pal: Palette }) {
  return <g><path d={LACE} fill={pal.ink} opacity="0.25" transform="translate(8 18)" /><path d={LACE} fill={pal.surface} />{range(23).map((i) => <g key={i} fill={pal.bg}><circle cx={122 + i * 38} cy="136" r="6" /><circle cx={122 + i * 38} cy="1784" r="6" /></g>)}{range(43).map((i) => <g key={i} fill={pal.bg}><circle cx="110" cy={166 + i * 37.8} r="6" /><circle cx="970" cy={166 + i * 37.8} r="6" /></g>)}<rect x="140" y="168" width="800" height="1584" fill="none" stroke={pal.accent2} strokeWidth="3" /><rect x="152" y="180" width="776" height="1560" fill="none" stroke={pal.accent2} strokeWidth="1.2" /></g>;
});
const Stamp = memo(function Stamp({ pal, kind }: { pal: Palette; kind: number }) {
  const c = [pal.accent, pal.accent3, pal.accent2][kind % 3];
  return <g><path d={`M-80 -100H80V100H-80Z`} fill="#fffaf0" stroke="#fffaf0" strokeWidth="16" strokeDasharray="0 15" strokeLinecap="round" /><rect x="-68" y="-88" width="136" height="176" fill={blend(c, "#ffffff", 0.14)} /><rect x="-60" y="-80" width="120" height="160" fill="none" stroke="#fffaf0" strokeWidth="2" />{kind % 3 === 0 ? <Rose r={48} light="#fffaf0" dark={c} seed="st" /> : kind % 3 === 1 ? <g fill="#fffaf0"><path d="M0 30C-50 0 -46 -44 -16 -44Q0 -42 0 -24Q0 -42 16 -44C46 -44 50 0 0 30Z" /></g> : <g fill="none" stroke="#fffaf0" strokeWidth="7"><circle cx="-16" cy="-8" r="28" /><circle cx="16" cy="-8" r="28" /></g>}<rect x="-46" y="50" width="92" height="5" fill="#fffaf0" /><rect x="-30" y="62" width="60" height="5" fill="#fffaf0" /></g>;
});
function Postmark({ p }: { p: number }) {
  const c = useCopy(); const { pal, fonts } = useInvitation(); const ff = fontStack(fonts.body); const d = c.date;
  return <g transform={`rotate(-14) scale(${1.4 - 0.4 * p})`} opacity={0.72 * p} fill="none" stroke={pal.ink} strokeWidth="4"><circle r="86" /><circle r="58" strokeWidth="2.5" />{range(4).map((i) => <path key={i} d={`M92 ${-42 + i * 26}q26 -14 52 0t52 0t52 0`} />)}{d && <g fill={pal.ink} stroke="none" fontFamily={ff} textAnchor="middle"><text y="-8" fontSize="30">{d.short}</text><text y="28" fontSize="30">{d.year}</text></g>}</g>;
}
const Seal = memo(function Seal({ pal }: { pal: Palette }) { return <g><path d={scallop(92, 9, 0.07)} fill={blend(pal.accent, "#000000", 0.22)} transform="translate(4 7)" /><path d={scallop(92, 9, 0.07)} fill={pal.accent} /><circle r="62" fill={blend(pal.accent, "#000000", 0.13)} /><circle r="62" fill="none" stroke={blend(pal.accent, "#ffffff", 0.24)} strokeWidth="4" /></g>; });
function SealText() { const c = useCopy(); const { pal, fonts } = useInvitation(); return <text textAnchor="middle" y="17" fontSize="50" fontFamily={fontStack(fonts.display)} fill={blend(pal.accent, "#ffffff", 0.45)}>{c.initials.join("&")}</text>; }
function Stage() {
  const pal = usePalette(); const { frame, index, current } = useWorld(); const up = ramp(frame, 52, 104, easeInOut); const fl = { stem: blend(pal.accent3, pal.ink, 0.3), fill: pal.accent3, fill2: blend(pal.accent3, pal.surface, 0.3) };
  const age = frame - current.from; const land = current.index === 0 ? ramp(frame, 104, 116) : ramp(age, 14, 26); const stampX = current.index % 2 ? 230 : 850;
  return <>
    <Fill style={{ background: `radial-gradient(ellipse at 40% 30%, ${blend(pal.bg, "#ffffff", 0.14)}, ${pal.bg} 50%, ${pal.bg2})` }} />
    <Layer><g opacity="0.22" stroke={pal.ink} strokeWidth="1.5">{range(38).map((i) => <path key={i} d={`M-10 ${i * 52}Q540 ${i * 52 + Math.sin(i * 2.3) * 22} 1090 ${i * 52 + 8}`} fill="none" />)}</g></Layer>
    <Layer>
      <g opacity={1 - up}><path d="M130 960L540 610L950 960Z" fill={blend(pal.bg2, pal.surface, 0.22)} transform={`translate(0 960) scale(1 ${ramp(frame, 26, 54, easeInOut)}) translate(0 -960)`} /></g>
      <g transform={`translate(540 ${mix(1290, 960, up)}) scale(${mix(0.78, 1, up)} ${mix(0.33, 1, up)}) translate(-540 -960)`}><Letter pal={pal} /></g>
      <Ornament><g opacity={up}><At x={stampX} y={282} r={(current.index % 2 ? -5 : 4)} s={0.92 * land}><Stamp pal={pal} kind={current.index} /></At><At x={stampX + (current.index % 2 ? 90 : -130)} y={312}><Postmark p={land} /></At>
        <At x={180} y={1750} r={-28} o={up}><Branch {...fl} length={420} bend={50} leaves={9} size={86} grow={up} /></At><At x={180} y={1750} r={-68} o={up}><Branch {...fl} length={330} bend={-40} leaves={7} size={80} grow={up} seed="v" /></At><At x={190} y={1740} r={index * 14}><Rose r={84 * up} light={blend(pal.accent, pal.surface, 0.72)} dark={blend(pal.accent, pal.surface, 0.25)} seed="v1" /></At><At x={300} y={1772}><Rose r={50 * up} light={pal.surface} dark={blend(pal.accent, pal.surface, 0.5)} seed="v2" /></At>
        <At x={880} y={1716} s={up * 0.86}><Seal pal={pal} /><SealText /></At></g></Ornament>
    </Layer>
  </>;
}
/** Envelope pocket, flap and seal sit in front of the letter until it has slid out. */
function Front() {
  const pal = usePalette(); const { frame } = useWorld(); if (frame > 112) return null;
  const flap = ramp(frame, 18, 38, easeInOut), down = ramp(frame, 60, 108, easeInOut); const env = blend(pal.bg2, pal.surface, 0.34), dark = blend(env, pal.ink, 0.16);
  return <Layer><g transform={`translate(0 ${down * 1100})`}><path d="M130 960V1560H950V960L540 1290Z" fill={env} /><path d="M130 1560L480 1240Q540 1196 600 1240L950 1560Z" fill={blend(env, pal.surface, 0.24)} stroke={dark} strokeWidth="3" /><path d="M130 960L500 1262M950 960L580 1262" stroke={dark} strokeWidth="3" />{flap < 1 && <path d="M130 960H950L575 1290Q540 1316 505 1290Z" fill={blend(env, pal.surface, 0.12)} stroke={dark} strokeWidth="3" transform={`translate(0 960) scale(1 ${1 - flap}) translate(0 -960)`} />}<g transform={`translate(540 ${mix(1290, 1330, ramp(frame, 12, 24))}) rotate(${ramp(frame, 12, 24) * 14})`} opacity={1 - ramp(frame, 22, 34)}><Seal pal={pal} /><SealText /></g></g></Layer>;
}
function LetterOpening(props: SceneProps) { return <Sequence from={82} layout="none"><FitBox box={{ x: 170, y: 460, w: 740, h: 1080 }}><Opening {...props} /></FitBox></Sequence>; }
LetterOpening.fullBleed = true;
void alpha;
export const art: TemplateArt = {
  theme: { reveal: "wipe", exit: "fade", couple: "stacked", family: "letter", events: "list", venue: "calendar", portrait: "oval", Divider: FlourishDivider },
  Stage, Front, scenes: { opening: LetterOpening }, box: () => ({ x: 170, y: 420, w: 740, h: 1060 }),
};
